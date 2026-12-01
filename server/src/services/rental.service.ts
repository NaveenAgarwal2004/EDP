import mongoose from 'mongoose';
import Listing from '../models/Listing.model';
import RentalTransaction, {
  type IRentalTransaction,
  type RentalStatus,
} from '../models/RentalTransaction.model';
import ExchangeConfirmation from '../models/ExchangeConfirmation.model';
import { ApiError } from '../utils/ApiError';
import { computeVerifiedSavings, recordConfirmedExchangeStats } from './exchange.service';
import { safeNotify } from './notification.service';
import { recordAdminAudit } from './audit.service';
import type { CreateRentalInput, UpdateRentalStatusInput } from '../schemas/rental.schema';

const assertValidId = (id: string, label = 'rental ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

const releaseBookedRange = async (
  listingId: mongoose.Types.ObjectId,
  rentalId: mongoose.Types.ObjectId,
  availabilityStatus: 'available' | 'rented' | 'unavailable' = 'available'
): Promise<void> => {
  await Listing.findByIdAndUpdate(listingId, {
    $pull: { bookedRanges: { rentalId } },
    $set: { availabilityStatus },
  });
};

/**
 * Create a campus-scoped rental request for a 'rent' listing.
 */
export const createRentalRequest = async (
  borrowerId: string,
  borrowerCampus: string,
  input: CreateRentalInput
): Promise<IRentalTransaction> => {
  assertValidId(input.listingId, 'listing ID');

  const listing = await Listing.findOne({ _id: input.listingId, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }
  if (listing.campus !== borrowerCampus) {
    throw new ApiError(403, 'Access denied: cannot request rental from another campus');
  }
  if (listing.type !== 'rent') {
    throw new ApiError(400, 'Rental requests can only be placed on rental listings');
  }
  if (listing.status !== 'active') {
    throw new ApiError(400, 'This listing is not currently open for rental requests');
  }
  if (listing.lister.toString() === borrowerId) {
    throw new ApiError(400, 'You cannot request to rent your own book');
  }

  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);

  const overlappingActive = await RentalTransaction.findOne({
    listing: listing._id,
    status: { $in: ['accepted', 'terms_agreed', 'handover_confirmed', 'active', 'overdue'] },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  }).lean();

  if (overlappingActive) {
    throw new ApiError(409, 'Selected dates overlap with an existing accepted or active rental');
  }

  const createdRental = await RentalTransaction.create({
    listing: listing._id,
    campus: listing.campus,
    owner: listing.lister,
    borrower: new mongoose.Types.ObjectId(borrowerId),
    startDate,
    endDate,
    rentalAmount: listing.price,
    rentalRatePeriod: listing.rentalRatePeriod || 'semester',
    status: 'requested',
    proposedTerms: input.proposedTerms,
    agreedTerms: '',
  });

  await safeNotify({
    recipientId: listing.lister,
    campus: listing.campus,
    type: 'rental',
    title: 'New Rental Request',
    message: `A campus student requested to rent "${listing.title}". Review terms in your Rentals tab.`,
    link: '/dashboard?tab=rentals',
  });

  return createdRental;
};

/**
 * Fetch rentals where the user is either owner or borrower.
 */
export const getMyRentals = async (userId: string): Promise<IRentalTransaction[]> => {
  return RentalTransaction.find({
    $or: [{ owner: userId }, { borrower: userId }],
  })
    .sort({ createdAt: -1 })
    .populate('listing', 'title author courseCode price type rentalRatePeriod images location')
    .populate('owner', 'name campus')
    .populate('borrower', 'name campus');
};

/**
 * Fetch single rental record with strict participant / admin authorization.
 */
export const getRentalById = async (
  rentalId: string,
  actorId: string,
  actorRole: string
): Promise<IRentalTransaction> => {
  assertValidId(rentalId);

  const rental = await RentalTransaction.findById(rentalId)
    .populate('listing', 'title author courseCode price type rentalRatePeriod images location')
    .populate('owner', 'name campus email')
    .populate('borrower', 'name campus email');

  if (!rental) {
    throw new ApiError(404, 'Rental record not found');
  }

  const isOwner = rental.owner._id.toString() === actorId;
  const isBorrower = rental.borrower._id.toString() === actorId;
  if (!isOwner && !isBorrower && actorRole !== 'admin') {
    throw new ApiError(403, 'Access denied: you are not a participant in this rental');
  }

  return rental;
};

/**
 * Actor-authorized rental lifecycle transitions with atomic date-overlap concurrency control.
 */
export const transitionRentalStatus = async (
  rentalId: string,
  actorId: string,
  actorRole: string,
  input: UpdateRentalStatusInput
): Promise<IRentalTransaction> => {
  assertValidId(rentalId);

  const rental = await RentalTransaction.findById(rentalId);
  if (!rental) {
    throw new ApiError(404, 'Rental record not found');
  }

  const isOwner = rental.owner.toString() === actorId;
  const isBorrower = rental.borrower.toString() === actorId;
  const isAdmin = actorRole === 'admin';

  if (!isOwner && !isBorrower && !isAdmin) {
    throw new ApiError(403, 'Access denied: you are not authorized to modify this rental');
  }

  switch (input.action) {
    case 'accept': {
      if (!isOwner) {
        throw new ApiError(403, 'Only the book owner can accept a rental request');
      }
      if (rental.status !== 'requested') {
        throw new ApiError(409, `Cannot accept a rental in '${rental.status}' state`);
      }

      // Atomic conditional overlap lock on the Listing document
      const lockedListing = await Listing.findOneAndUpdate(
        {
          _id: rental.listing,
          status: 'active',
          isDeleted: false,
          bookedRanges: {
            $not: {
              $elemMatch: {
                startDate: { $lte: rental.endDate },
                endDate: { $gte: rental.startDate },
              },
            },
          },
        },
        {
          $push: {
            bookedRanges: {
              rentalId: rental._id,
              startDate: rental.startDate,
              endDate: rental.endDate,
            },
          },
        },
        { returnDocument: 'after' }
      );

      if (!lockedListing) {
        throw new ApiError(
          409,
          'This book already has an overlapping accepted or active rental for those dates'
        );
      }

      const accepted = await RentalTransaction.findOneAndUpdate(
        { _id: rental._id, status: 'requested' },
        {
          $set: {
            status: 'accepted',
            termsAgreedByOwner: true,
            agreedTerms: input.agreedTerms || rental.proposedTerms,
          },
        },
        { returnDocument: 'after' }
      );

      if (!accepted) {
        await releaseBookedRange(rental.listing, rental._id);
        throw new ApiError(409, 'Rental state changed concurrently; please refresh');
      }

      await safeNotify({
        recipientId: rental.borrower,
        campus: rental.campus,
        type: 'rental',
        title: 'Rental Request Accepted',
        message: 'The book owner accepted your rental request. Review terms to confirm handover.',
        link: '/dashboard?tab=rentals',
      });

      return accepted;
    }

    case 'reject': {
      if (!isOwner) {
        throw new ApiError(403, 'Only the book owner can reject a rental request');
      }
      if (rental.status !== 'requested') {
        throw new ApiError(400, `Cannot reject a rental in '${rental.status}' state`);
      }
      rental.status = 'rejected';
      await rental.save();
      await safeNotify({
        recipientId: rental.borrower,
        campus: rental.campus,
        type: 'rental',
        title: 'Rental Request Declined',
        message: 'Your rental request was declined by the book owner.',
        link: '/dashboard?tab=rentals',
      });
      return rental;
    }

    case 'cancel': {
      if (!isOwner && !isBorrower && !isAdmin) {
        throw new ApiError(403, 'Not authorized to cancel this rental');
      }
      const cancellable: RentalStatus[] = ['requested', 'accepted', 'terms_agreed'];
      if (!cancellable.includes(rental.status)) {
        throw new ApiError(400, `Cannot cancel a rental in '${rental.status}' state`);
      }

      const hadBookingLock = rental.status === 'accepted' || rental.status === 'terms_agreed';
      rental.status = 'cancelled';
      await rental.save();

      if (hadBookingLock) {
        await releaseBookedRange(rental.listing, rental._id, 'available');
      }
      return rental;
    }

    case 'agree_terms': {
      if (!isOwner && !isBorrower) {
        throw new ApiError(403, 'Only rental participants can agree to terms');
      }
      if (rental.status !== 'accepted') {
        throw new ApiError(400, `Rental must be 'accepted' before confirming terms`);
      }

      if (input.agreedTerms && isOwner) {
        rental.agreedTerms = input.agreedTerms;
      }
      if (isOwner) rental.termsAgreedByOwner = true;
      if (isBorrower) rental.termsAgreedByBorrower = true;

      if (rental.termsAgreedByOwner && rental.termsAgreedByBorrower) {
        rental.status = 'terms_agreed';
      }
      await rental.save();
      return rental;
    }

    case 'confirm_handover': {
      if (!isOwner && !isBorrower) {
        throw new ApiError(403, 'Only rental participants can confirm handover');
      }
      if (rental.status !== 'terms_agreed' && rental.status !== 'handover_confirmed') {
        throw new ApiError(400, `Rental must be in 'terms_agreed' before confirming handover`);
      }

      if (isOwner) rental.handoverConfirmedByOwner = true;
      if (isBorrower) rental.handoverConfirmedByBorrower = true;
      if (input.conditionNotes) {
        rental.handoverConditionNotes = input.conditionNotes;
      }
      if (input.photos && input.photos.length > 0) {
        rental.handoverPhotos = [...rental.handoverPhotos, ...input.photos].slice(0, 3);
      }

      if (rental.handoverConfirmedByOwner && rental.handoverConfirmedByBorrower) {
        rental.status = 'active';
        rental.handedOverAt = new Date();
        await Listing.findByIdAndUpdate(rental.listing, {
          $set: { availabilityStatus: 'rented' },
        });
      } else {
        rental.status = 'handover_confirmed';
      }

      await rental.save();
      return rental;
    }

    case 'mark_overdue': {
      if (!isOwner && !isAdmin) {
        throw new ApiError(403, 'Only the book owner or admin can flag a rental as overdue');
      }
      if (rental.status !== 'active') {
        throw new ApiError(400, 'Only active rentals can be marked overdue');
      }
      rental.status = 'overdue';
      await rental.save();
      return rental;
    }

    case 'confirm_return': {
      if (!isOwner && !isBorrower) {
        throw new ApiError(403, 'Only rental participants can confirm return');
      }
      if (!['active', 'overdue', 'returned'].includes(rental.status)) {
        throw new ApiError(400, `Cannot confirm return in '${rental.status}' state`);
      }

      if (isBorrower) {
        rental.returnInitiatedByBorrower = true;
        if (!rental.returnedAt) rental.returnedAt = new Date();
        if (rental.status === 'active' || rental.status === 'overdue') {
          rental.status = 'returned';
        }
      }

      if (isOwner) {
        if (!rental.returnInitiatedByBorrower && rental.status !== 'returned') {
          throw new ApiError(400, 'Borrower must initiate return or hand back book first');
        }
        rental.returnConfirmedByOwner = true;
        rental.status = 'completed';
        rental.completedAt = new Date();
      }

      if (input.conditionNotes) {
        rental.returnConditionNotes = input.conditionNotes;
      }
      if (input.photos && input.photos.length > 0) {
        rental.returnPhotos = [...rental.returnPhotos, ...input.photos].slice(0, 3);
      }

      await rental.save();

      if (rental.status === 'completed') {
        await releaseBookedRange(rental.listing, rental._id, 'available');

        const listingDoc = await Listing.findById(rental.listing).select('referenceMrp').lean();
        const verifiedSavings = computeVerifiedSavings(
          listingDoc?.referenceMrp,
          rental.rentalAmount
        );

        const existingConfirmation = await ExchangeConfirmation.findOne({
          rentalTransaction: rental._id,
        });
        if (!existingConfirmation) {
          const confirmedExchange = await ExchangeConfirmation.create({
            listing: rental.listing,
            campus: rental.campus,
            transactionType: 'rent',
            rentalTransaction: rental._id,
            seller: rental.owner,
            buyer: rental.borrower,
            agreedPrice: rental.rentalAmount,
            referenceMrp: listingDoc?.referenceMrp,
            verifiedSavings,
            confirmedBySeller: true,
            confirmedByBuyer: true,
            status: 'confirmed',
            confirmedAt: new Date(),
          });
          await recordConfirmedExchangeStats(confirmedExchange._id);
        }
      }

      return rental;
    }

    case 'dispute': {
      if (!isOwner && !isBorrower) {
        throw new ApiError(403, 'Only rental participants can open a dispute');
      }
      const disputable: RentalStatus[] = [
        'accepted',
        'terms_agreed',
        'handover_confirmed',
        'active',
        'overdue',
        'returned',
      ];
      if (!disputable.includes(rental.status)) {
        throw new ApiError(400, `Cannot dispute a rental in '${rental.status}' state`);
      }

      rental.status = 'disputed';
      rental.damageReport = {
        reportedBy: new mongoose.Types.ObjectId(actorId),
        description: input.damageDescription,
        photos: input.photos || [],
        estimatedCost: input.estimatedCost,
        reportedAt: new Date(),
      };
      await rental.save();
      return rental;
    }

    default:
      throw new ApiError(400, 'Unsupported rental action');
  }
};

/**
 * Admin: list rentals (optionally filtered by status/campus) for dispute oversight.
 */
export const getRentalsAdmin = async (
  status?: string,
  campus?: string
): Promise<IRentalTransaction[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (campus) filter.campus = campus;

  return RentalTransaction.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('listing', 'title courseCode campus')
    .populate('owner', 'name email campus')
    .populate('borrower', 'name email campus');
};

/**
 * Admin: resolve a disputed rental and free the listing's booked range.
 */
export const resolveRentalDisputeAdmin = async (
  rentalId: string,
  adminId: string,
  outcome: 'resolved_completed' | 'resolved_cancelled',
  notes: string
): Promise<IRentalTransaction> => {
  assertValidId(rentalId);

  const rental = await RentalTransaction.findById(rentalId);
  if (!rental) {
    throw new ApiError(404, 'Rental record not found');
  }
  if (rental.status !== 'disputed') {
    throw new ApiError(400, 'Only disputed rentals can be resolved via admin');
  }

  rental.status = outcome === 'resolved_completed' ? 'completed' : 'cancelled';
  if (outcome === 'resolved_completed') {
    rental.completedAt = new Date();
  }
  rental.disputeResolution = {
    resolvedBy: new mongoose.Types.ObjectId(adminId),
    outcome,
    notes,
    resolvedAt: new Date(),
  };

  await rental.save();
  await releaseBookedRange(rental.listing, rental._id, 'available');
  await recordAdminAudit({
    actorId: adminId,
    campus: rental.campus,
    action: `rental_dispute_${outcome}`,
    targetModel: 'RentalTransaction',
    targetId: rental._id,
    reason: notes,
  });
  return rental;
};

