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
  recordContactIntent,
} from '../services/listing.service';
import { getSavedListings, toggleSavedListing } from '../services/savedListing.service';
import { getListingRecommendations } from '../services/matching.service';
import {
  initiateExchangeConfirmation,
  confirmExchangeById,
  getMyExchanges,
} from '../services/exchange.service';
import { env } from '../config/env';

const resolveEffectiveCampus = (req: Request): string => {
  if (req.user) {
    if (req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()) {
      return req.query.campus.trim();
    }
    return req.user.campus;
  }
  return env.DEFAULT_CAMPUS_NAME;
};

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
  const campus = resolveEffectiveCampus(req);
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
  const listing = await getListingById(id, {
    campus: req.user?.campus,
    role: req.user?.role,
    isEmailVerified: req.user?.isEmailVerified,
  });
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
 */
export const contactSellerHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  await recordContactIntent(id, req.user.userId, req.user.campus, req.user.role);
  res.status(200).json(apiResponse(true, 'Seller notified of contact intent', null));
};

/**
 * POST /api/v1/listings/:id/save
 */
export const toggleSaveListingHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const result = await toggleSavedListing(
    req.user.userId,
    req.user.campus,
    req.user.role,
    req.params.id as string
  );
  res
    .status(200)
    .json(
      apiResponse(
        true,
        result.saved ? 'Listing saved to bookmarks' : 'Listing removed from bookmarks',
        result
      )
    );
};

/**
 * GET /api/v1/listings/saved
 */
export const getSavedListingsHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const saved = await getSavedListings(req.user.userId, req.user.campus);
  res.status(200).json(apiResponse(true, 'Saved listings fetched successfully', saved));
};

/**
 * GET /api/v1/listings/:id/recommendations
 */
export const getListingRecommendationsHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const recommendations = await getListingRecommendations(
    req.params.id as string,
    req.user?.campus,
    req.user?.role
  );
  res
    .status(200)
    .json(apiResponse(true, 'Recommended campus books fetched', recommendations));
};

/**
 * POST /api/v1/listings/:id/confirm-exchange
 */
export const initiateExchangeHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const exchange = await initiateExchangeConfirmation(
    req.params.id as string,
    req.user.userId,
    req.user.campus,
    req.body
  );
  res
    .status(201)
    .json(apiResponse(true, 'Exchange initiated; awaiting peer confirmation', exchange));
};

/**
 * PATCH /api/v1/listings/exchanges/:exchangeId/confirm
 */
export const confirmExchangeHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const exchange = await confirmExchangeById(
    req.params.exchangeId as string,
    req.user.userId
  );
  res.status(200).json(apiResponse(true, 'Exchange confirmed and recorded', exchange));
};

/**
 * GET /api/v1/listings/exchanges/mine
 */
export const getMyExchangesHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const exchanges = await getMyExchanges(req.user.userId);
  res.status(200).json(apiResponse(true, 'Your exchanges fetched successfully', exchanges));
};
