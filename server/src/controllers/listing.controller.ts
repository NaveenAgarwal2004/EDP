import { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import {
  createListing,
  getListings,
  getListingById,
  getMyListings,
  updateListing,
  softDeleteListing,
  markStatus,
  renewListing,
} from '../services/listing.service';
import Listing from '../models/Listing.model';
import User from '../models/User.model';
import { sendContactNotification } from '../services/email.service';
import { env } from '../config/env';

/**
 * POST /api/v1/listings
 */
export const createListingHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const listing = await createListing(req.user.userId, req.user.campus, req.body);
  res.status(201).json(apiResponse(true, 'Book listing created successfully', listing));
};

/**
 * GET /api/v1/listings
 */
export const getListingsHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = (req.query.campus as string) || req.user?.campus || env.DEFAULT_CAMPUS_NAME;
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;
  const courseCode = req.query.courseCode as string | undefined;
  const condition = req.query.condition as string | undefined;
  const type = req.query.type as string | undefined;
  const sort = req.query.sort as string | undefined;

  const result = await getListings({
    campus,
    page,
    limit,
    courseCode,
    condition,
    type,
    sort,
  });

  res.status(200).json(apiResponse(true, 'Listings fetched successfully', result));
};

/**
 * GET /api/v1/listings/mine
 */
export const getMyListingsHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const listings = await getMyListings(req.user.userId);
  res.status(200).json(apiResponse(true, 'Your listings fetched successfully', listings));
};

/**
 * GET /api/v1/listings/:id
 */
export const getListingByIdHandler = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string;
  const includeContact = !!(req.user && req.user.isEmailVerified);

  const listing = await getListingById(id, includeContact);
  res.status(200).json(apiResponse(true, 'Listing details retrieved', listing));
};

/**
 * PUT /api/v1/listings/:id
 */
export const updateListingHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const updated = await updateListing(id, req.user.userId, req.user.role, req.body);
  res.status(200).json(apiResponse(true, 'Listing updated successfully', updated));
};

/**
 * DELETE /api/v1/listings/:id
 */
export const deleteListingHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  await softDeleteListing(id, req.user.userId, req.user.role);
  res.status(200).json(apiResponse(true, 'Listing removed successfully', null));
};

/**
 * PATCH /api/v1/listings/:id/status
 */
export const markStatusHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const { status } = req.body;
  const updated = await markStatus(id, req.user.userId, req.user.role, status);
  res.status(200).json(apiResponse(true, `Listing status updated to ${status}`, updated));
};

/**
 * PATCH /api/v1/listings/:id/renew
 */
export const renewListingHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const renewed = await renewListing(id, req.user.userId, req.user.role);
  res.status(200).json(apiResponse(true, 'Listing renewed for an additional 60 days', renewed));
};

/**
 * PATCH /api/v1/listings/:id/contact
 * Increment contactCount and send notification email to seller.
 */
export const contactSellerHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const listing = await Listing.findById(id).populate('lister', 'name email phone');

  if (!listing || listing.isDeleted) {
    throw new ApiError(404, 'Listing not found');
  }

  listing.contactCount += 1;
  await listing.save();

  const lister = (listing.lister as unknown) as { name: string; email: string; phone?: string };
  const buyer = await User.findById(req.user.userId).select('name phone');

  if (lister?.email) {
    sendContactNotification(
      lister.email,
      lister.name,
      listing.title,
      buyer?.name || 'A fellow student',
      buyer?.phone
    );
  }

  res.status(200).json(apiResponse(true, 'Seller notified of contact intent', null));
};
