import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import {
  createRentalRequest,
  getMyRentals,
  getRentalById,
  transitionRentalStatus,
} from '../services/rental.service';

export const createRentalHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const rental = await createRentalRequest(req.user.userId, req.user.campus, req.body);
  res.status(201).json(apiResponse(true, 'Rental request submitted to book owner', rental));
};

export const getMyRentalsHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const rentals = await getMyRentals(req.user.userId);
  res.status(200).json(apiResponse(true, 'Rentals fetched successfully', rentals));
};

export const getRentalByIdHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const rental = await getRentalById(req.params.id as string, req.user.userId, req.user.role);
  res.status(200).json(apiResponse(true, 'Rental details retrieved', rental));
};

export const updateRentalStatusHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const updated = await transitionRentalStatus(
    req.params.id as string,
    req.user.userId,
    req.user.role,
    req.body
  );
  res.status(200).json(apiResponse(true, `Rental status updated to ${updated.status}`, updated));
};

