import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { apiResponse } from '../utils/apiResponse';
import {
  generateListingSuggestion,
  generateMentorMatchSuggestion,
  generateSearchSuggestion,
} from '../services/ai.service';

export const assistListingController = asyncHandler(async (req: Request, res: Response) => {
  const suggestion = await generateListingSuggestion(req.body);
  res
    .status(200)
    .json(
      apiResponse(
        true,
        'Review and confirm suggested listing details before applying',
        suggestion
      )
    );
});

export const assistSearchController = asyncHandler(async (req: Request, res: Response) => {
  const suggestion = await generateSearchSuggestion(req.body);
  res.status(200).json(apiResponse(true, 'Search query suggestions generated', suggestion));
});

export const assistMentorMatchController = asyncHandler(async (req: Request, res: Response) => {
  const suggestion = await generateMentorMatchSuggestion(req.body);
  res
    .status(200)
    .json(apiResponse(true, 'Mentorship preparation suggestions generated', suggestion));
});
