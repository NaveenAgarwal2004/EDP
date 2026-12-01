import mongoose from 'mongoose';
import Listing from '../models/Listing.model';
import User from '../models/User.model';
import ExchangeConfirmation, { type IExchangeConfirmation } from '../models/ExchangeConfirmation.model';
import { ApiError } from '../utils/ApiError';
import { increment, incrementSavings } from './stats.service';
import { safeNotify } from './notification.service';
import type { InitiateExchangeInput } from '../schemas/rental.schema';

/**
 * Atomically record platform exchange metrics once upon verified dual-party confirmation.
 */
export const recordConfirmedExchangeStats = async (
  exchangeId: mongoose.Types.ObjectId | string
): Promise<void> => {
  const claimed = await ExchangeConfirmation.findOneAndUpdate(
    { _id: exchangeId, status: 'confirmed', statsRecorded: false },
    { $set: { statsRecorded: true } },
    { returnDocument: 'after' }
  );

  if (!claimed) return;

  await increment('totalExchanges');
  if (claimed.verifiedSavings > 0) {
    await incrementSavings(claimed.verifiedSavings);
  }
};

export const computeVerifiedSavings = (
  referenceMrp: number | undefined,
  agreedPrice: number
): number => {
  if (!referenceMrp || referenceMrp <= 0 || referenceMrp <= agreedPrice) {
    return 0;
  }
  return Math.round(referenceMrp - agreedPrice);
};

/**
 * Initiate or complete a sale/donation exchange confirmation between two same-campus students.
 */
export const initiateExchangeConfirmation = async (
  listingId: string,
  actorId: string,
  actorCampus: string,
  input: InitiateExchangeInput
): Promise<IExchangeConfirmation> => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new ApiError(400, 'Invalid listing ID format');
  }

  const listing = await Listing.findOne({ _id: listingId, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.campus !== actorCampus) {
    throw new ApiError(403, 'Access denied: cross-campus exchanges are not permitted');
  }

  if (listing.status === 'sold' || listing.status === 'expired') {
    throw new ApiError(400, `Cannot initiate exchange for a ${listing.status} listing`);
  }

  if (listing.lister.toString() !== actorId) {
    throw new ApiError(403, 'Only the listing owner can initiate an exchange with the buyer');
  }

  const peer = await User.findOne({
    email: input.peerEmail.toLowerCase().trim(),
    isDeleted: false,
    isActive: true,
  })
    .select('_id campus isEmailVerified')
    .lean();

  if (!peer) {
    throw new ApiError(404, 'No active student account found for the specified email');
  }
  if (!peer.isEmailVerified) {
    throw new ApiError(400, 'The specified peer has not verified their campus email');
  }
  if (peer.campus !== listing.campus) {
    throw new ApiError(403, 'Peer student must belong to the same campus');
  }
  if (peer._id.toString() === actorId) {
    throw new ApiError(400, 'Seller and buyer must be two different students');
  }

  const existingOpen = await ExchangeConfirmation.findOne({
    listing: listing._id,
    status: { $in: ['pending_buyer', 'pending_seller', 'confirmed'] },
  });
  if (existingOpen) {
    throw new ApiError(409, 'An exchange confirmation already exists for this listing');
  }

  const finalPrice = listing.type === 'donate' ? 0 : input.agreedPrice;
  const verifiedSavings = computeVerifiedSavings(listing.referenceMrp, finalPrice);

  const exchange = await ExchangeConfirmation.create({
    listing: listing._id,
    campus: listing.campus,
    transactionType: listing.type,
    seller: listing.lister,
    buyer: peer._id,
    agreedPrice: finalPrice,
    referenceMrp: listing.referenceMrp,
    verifiedSavings,
    confirmedBySeller: true,
    confirmedByBuyer: false,
    status: 'pending_buyer',
  });

  if (listing.status === 'active') {
    listing.status = 'booked';
    await listing.save();
  }

  await safeNotify({
    recipientId: peer._id,
    campus: listing.campus,
    type: 'exchange',
    title: 'Confirm Book Exchange',
    message: `Seller initiated exchange confirmation for "${listing.title}". Confirm handover in Rentals & Exchanges.`,
    link: '/dashboard?tab=rentals',
  });

  return exchange;
};

/**
 * Counter-confirm a pending exchange (buyer confirms seller-initiated exchange).
 */
export const confirmExchangeById = async (
  exchangeId: string,
  actorId: string
): Promise<IExchangeConfirmation> => {
  if (!mongoose.Types.ObjectId.isValid(exchangeId)) {
    throw new ApiError(400, 'Invalid exchange ID format');
  }

  const exchange = await ExchangeConfirmation.findById(exchangeId);
  if (!exchange) {
    throw new ApiError(404, 'Exchange confirmation record not found');
  }

  if (exchange.status === 'confirmed') {
    return exchange;
  }
  if (exchange.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled exchange cannot be confirmed');
  }

  const isSeller = exchange.seller.toString() === actorId;
  const isBuyer = exchange.buyer.toString() === actorId;
  if (!isSeller && !isBuyer) {
    throw new ApiError(403, 'You are not a participant in this exchange');
  }

  if (isBuyer && exchange.status === 'pending_buyer') {
    exchange.confirmedByBuyer = true;
  } else if (isSeller && exchange.status === 'pending_seller') {
    exchange.confirmedBySeller = true;
  } else {
    throw new ApiError(400, 'Waiting on the other participant to confirm this exchange');
  }

  if (exchange.confirmedBySeller && exchange.confirmedByBuyer) {
    exchange.status = 'confirmed';
    exchange.confirmedAt = new Date();
  }

  await exchange.save();

  if (exchange.status === 'confirmed') {
    await Listing.findByIdAndUpdate(exchange.listing, {
      $set: { status: 'sold', availabilityStatus: 'unavailable' },
    });
    await recordConfirmedExchangeStats(exchange._id);
    await safeNotify({
      recipientId: exchange.seller,
      campus: exchange.campus,
      type: 'exchange',
      title: 'Exchange Dual-Confirmed',
      message: 'Both parties confirmed the textbook exchange. Verified impact stats updated.',
      link: '/dashboard?tab=rentals',
    });
  }

  return exchange;
};

/**
 * List private exchange confirmation records where the caller is seller or buyer.
 */
export const getMyExchanges = async (userId: string): Promise<IExchangeConfirmation[]> => {
  return ExchangeConfirmation.find({
    $or: [{ seller: userId }, { buyer: userId }],
  })
    .sort({ createdAt: -1 })
    .populate('listing', 'title author type price referenceMrp referenceSource status')
    .populate('seller', 'name campus')
    .populate('buyer', 'name campus');
};

