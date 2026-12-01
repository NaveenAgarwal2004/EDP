import { z } from 'zod';

export const createReportSchema = z.object({
  reason: z.enum(
    [
      'Inappropriate content',
      'Wrong price / scam',
      'Fake book / copyright',
      'Already sold',
      'Other',
    ],
    { message: 'Please select a valid report reason' }
  ),
  details: z.string().trim().max(500, 'Details cannot exceed 500 characters').optional().default(''),
});

export const resolveReportSchema = z.object({
  status: z.enum(['resolved', 'dismissed'], {
    message: 'Status must be resolved or dismissed',
  }),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ResolveReportInput = z.infer<typeof resolveReportSchema>;

