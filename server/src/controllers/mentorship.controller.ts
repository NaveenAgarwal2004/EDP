import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import {
  addAvailabilitySlot,
  applyAsMentor,
  deleteAvailabilitySlot,
  getMentorAvailability,
  getMentorById,
  getMyMentorProfile,
  getMySessions,
  getSessionById,
  listApprovedMentors,
  requestMentorshipSession,
  submitMentorReview,
  transitionSessionStatus,
  updateMyMentorProfile,
} from '../services/mentorship.service';

export const listMentorsHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.user
    ? req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()
      ? req.query.campus.trim()
      : req.user.campus
    : env.DEFAULT_CAMPUS_NAME;

  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;
  const category = req.query.category as string | undefined;
  const q = req.query.q as string | undefined;

  const result = await listApprovedMentors({ campus, category, q, page, limit });
  res.status(200).json(apiResponse(true, 'Mentors fetched successfully', result));
};

export const getMyMentorProfileHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const data = await getMyMentorProfile(req.user.userId);
  res.status(200).json(apiResponse(true, 'Mentor profile retrieved', data));
};

export const applyMentorHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const profile = await applyAsMentor(req.user.userId, req.user.campus, req.body);
  res.status(201).json(apiResponse(true, 'Mentor application submitted for review', profile));
};

export const updateMentorProfileHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const profile = await updateMyMentorProfile(req.user.userId, req.body);
  res.status(200).json(apiResponse(true, 'Mentor profile updated', profile));
};

export const getMentorByIdHandler = async (req: Request, res: Response): Promise<void> => {
  const result = await getMentorById(
    req.params.id as string,
    req.user?.campus,
    req.user?.userId,
    req.user?.role
  );
  res.status(200).json(apiResponse(true, 'Mentor detail fetched successfully', result));
};

export const getMentorAvailabilityHandler = async (req: Request, res: Response): Promise<void> => {
  const slots = await getMentorAvailability(
    req.params.id as string,
    req.user?.campus,
    req.user?.role
  );
  res.status(200).json(apiResponse(true, 'Availability slots fetched successfully', slots));
};

export const addAvailabilityHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const slot = await addAvailabilitySlot(req.user.userId, req.body);
  res.status(201).json(apiResponse(true, 'Availability slot added', slot));
};

export const deleteAvailabilityHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  await deleteAvailabilitySlot(req.user.userId, req.params.slotId as string);
  res.status(200).json(apiResponse(true, 'Availability slot removed', null));
};

export const requestSessionHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const session = await requestMentorshipSession(req.user.userId, req.user.campus, req.body);
  res.status(201).json(apiResponse(true, 'Mentorship session requested', session));
};

export const getMySessionsHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const sessions = await getMySessions(req.user.userId);
  res.status(200).json(apiResponse(true, 'Sessions fetched successfully', sessions));
};

export const getSessionByIdHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const session = await getSessionById(
    req.params.id as string,
    req.user.userId,
    req.user.role
  );
  res.status(200).json(apiResponse(true, 'Session details fetched', session));
};

export const updateSessionStatusHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const updated = await transitionSessionStatus(
    req.params.id as string,
    req.user.userId,
    req.user.role,
    req.body
  );
  const message =
    req.body.action === 'complete' && updated.status !== 'completed'
      ? 'Completion confirmation recorded; waiting for the other participant to confirm'
      : `Session status updated to ${updated.status}`;

  res.status(200).json(apiResponse(true, message, updated));
};

export const submitMentorReviewHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const review = await submitMentorReview(
    req.params.id as string,
    req.user.userId,
    req.body
  );
  res.status(201).json(apiResponse(true, 'Review submitted successfully', review));
};

