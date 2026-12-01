import { z } from 'zod';

export const CAMPUS_GUIDE_CATEGORIES = [
  'university orientation',
  'academic expectations',
  'semester preparation',
  'subject strategies',
  'clubs and societies',
  'campus facilities',
  'internship and placement prep',
  'senior experiences',
  'faqs',
] as const;

const isSafeHttpsUrl = (raw: string): boolean => {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const createCampusGuideSchema = z
  .object({
    title: z.string().trim().min(5, 'Title must be at least 5 characters').max(180),
    summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(300),
    body: z.string().trim().min(30, 'Content body must be at least 30 characters').max(6000),
    category: z.enum(CAMPUS_GUIDE_CATEGORIES),
    guidanceType: z.enum(['student_advice', 'official_policy']).default('student_advice'),
    policySourceUrl: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.policySourceUrl && data.policySourceUrl.length > 0 && !isSafeHttpsUrl(data.policySourceUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['policySourceUrl'],
        message: 'Policy source URL must be a valid HTTPS URL',
      });
    }
    if (
      data.guidanceType === 'official_policy' &&
      (!data.policySourceUrl || !isSafeHttpsUrl(data.policySourceUrl))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['policySourceUrl'],
        message: 'Official University Policy articles must cite an official HTTPS reference URL',
      });
    }
  });

export const createGuideFeedbackSchema = z
  .object({
    feedbackType: z.enum(['helpful_vote', 'correction']),
    isHelpful: z.boolean().optional(),
    correctionNote: z.string().trim().max(600).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.feedbackType === 'helpful_vote' && typeof data.isHelpful !== 'boolean') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['isHelpful'],
        message: 'Specify whether the guide was helpful',
      });
    }
    if (
      data.feedbackType === 'correction' &&
      (!data.correctionNote || data.correctionNote.length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['correctionNote'],
        message: 'Provide a clear factual correction (at least 5 characters)',
      });
    }
  });

export const adminReviewGuideSchema = z.object({
  status: z.enum(['approved', 'rejected', 'archived']),
  guidanceType: z.enum(['student_advice', 'official_policy']).optional(),
  moderationNote: z.string().trim().max(400).optional(),
});

export const adminResolveGuideCorrectionSchema = z.object({
  status: z.enum(['applied', 'dismissed']),
  resolutionNote: z.string().trim().min(3, 'Resolution note is required').max(400),
  updatedBody: z.string().trim().min(30).max(6000).optional(),
});

export type CreateCampusGuideInput = z.infer<typeof createCampusGuideSchema>;
export type CreateGuideFeedbackInput = z.infer<typeof createGuideFeedbackSchema>;
export type AdminReviewGuideInput = z.infer<typeof adminReviewGuideSchema>;
export type AdminResolveGuideCorrectionInput = z.infer<typeof adminResolveGuideCorrectionSchema>;

