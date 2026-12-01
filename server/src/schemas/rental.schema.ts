import { z } from 'zod';
import { trustedImageArraySchema } from './listing.schema';

export const createRentalSchema = z
  .object({
    listingId: z.string().trim().min(1, 'Listing ID is required'),
    startDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid start date'),
    endDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid end date'),
    proposedTerms: z
      .string()
      .trim()
      .min(5, 'Describe proposed handover & return terms (at least 5 characters)')
      .max(500, 'Proposed terms cannot exceed 500 characters'),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'Return date must be after start date',
      });
    }
    const maxRangeMs = 365 * 24 * 60 * 60 * 1000;
    if (end.getTime() - start.getTime() > maxRangeMs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'Rental duration cannot exceed 365 days',
      });
    }
  });

export const updateRentalStatusSchema = z
  .object({
    action: z.enum([
      'accept',
      'reject',
      'cancel',
      'agree_terms',
      'confirm_handover',
      'mark_overdue',
      'confirm_return',
      'dispute',
    ]),
    agreedTerms: z.string().trim().max(500).optional(),
    conditionNotes: z.string().trim().max(500).optional(),
    photos: trustedImageArraySchema.optional(),
    damageDescription: z.string().trim().max(600).optional(),
    estimatedCost: z.number().min(0).max(50000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === 'dispute' && (!data.damageDescription || data.damageDescription.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['damageDescription'],
        message: 'Provide a brief reason or damage description when raising a dispute',
      });
    }
  });

export const resolveRentalDisputeSchema = z.object({
  outcome: z.enum(['resolved_completed', 'resolved_cancelled']),
  notes: z.string().trim().min(3, 'Resolution notes are required').max(600),
});

export const initiateExchangeSchema = z.object({
  peerEmail: z.string().trim().email('Provide a valid verified student email'),
  agreedPrice: z.number().min(0).max(50000),
});

export type CreateRentalInput = z.infer<typeof createRentalSchema>;
export type UpdateRentalStatusInput = z.infer<typeof updateRentalStatusSchema>;
export type ResolveRentalDisputeInput = z.infer<typeof resolveRentalDisputeSchema>;
export type InitiateExchangeInput = z.infer<typeof initiateExchangeSchema>;

