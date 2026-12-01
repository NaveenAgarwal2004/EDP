import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import {
  getMembershipPlans,
  getMyMembershipSummary,
  getSubscriptionsAdmin,
  grantPilotMembershipAdmin,
  revokeMembershipAdmin,
} from '../services/subscription.service';

export const getPlansHandler = async (_req: Request, res: Response): Promise<void> => {
  const plans = await getMembershipPlans();
  res.status(200).json(apiResponse(true, 'Membership plans fetched successfully', plans));
};

export const getMyMembershipHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const summary = await getMyMembershipSummary(req.user.userId);
  res.status(200).json(apiResponse(true, 'Membership summary retrieved', summary));
};

export const getAdminSubscriptionsHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const campus = req.query.campus as string | undefined;
  const result = await getSubscriptionsAdmin(campus);
  res.status(200).json(apiResponse(true, 'Pilot memberships & audit logs fetched', result));
};

export const grantPilotMembershipHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const membership = await grantPilotMembershipAdmin(req.user.userId, req.body);
  res.status(201).json(apiResponse(true, 'Campus Plus pilot access granted cleanly', membership));
};

export const revokeMembershipHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const revoked = await revokeMembershipAdmin(
    req.params.membershipId as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, 'Campus Plus pilot membership revoked', revoked));
};

