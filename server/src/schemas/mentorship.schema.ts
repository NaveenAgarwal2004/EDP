import { z } from 'zod';

export const MENTORSHIP_CATEGORIES = [
  'academic guidance',
  'technical skills',
  'exam preparation',
  'campus experience',
  'career and project guidance',
] as const;

export const createMentorProfileSchema = z.object({
  categories: z
    .array(z.enum(MENTORSHIP_CATEGORIES))
    .min(1, 'Select at least one mentorship category')
    .max(5),
  expertise: z
    .array(z.string().trim().min(1).max(60))
    .max(12)
    .default([]),
  subjects: z
    .array(z.string().trim().min(1).max(40))
    .max(12)
    .default([]),
  bio: z
    .string()
    .trim()
    .min(20, 'Bio must be at least 20 characters')
    .max(800, 'Bio cannot exceed 800 characters'),
  experienceSummary: z.string().trim().max(400).default(''),
  sessionDurationMinutes: z
    .union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)])
    .default(30),
  shareContactOnAccept: z.boolean().default(true),
  conductAccepted: z.literal(true, {
    message: 'You must agree to the Campus Mentorship Code of Conduct',
  }),
});

export const updateMentorProfileSchema = z.object({
  categories: z.array(z.enum(MENTORSHIP_CATEGORIES)).min(1).max(5).optional(),
  expertise: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
  subjects: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  bio: z.string().trim().min(20).max(800).optional(),
  experienceSummary: z.string().trim().max(400).optional(),
  sessionDurationMinutes: z
    .union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)])
    .optional(),
  isPaused: z.boolean().optional(),
  shareContactOnAccept: z.boolean().optional(),
});

export const createAvailabilitySchema = z
  .object({
    startTime: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid start time'),
    endTime: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid end time'),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    if (start <= new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startTime'],
        message: 'Availability slot must be in the future',
      });
    }
    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'End time must be after start time',
      });
    }
    const diffMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    if (diffMinutes < 15 || diffMinutes > 180) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'Session slot must be between 15 and 180 minutes',
      });
    }
  });

export const createSessionSchema = z.object({
  mentorProfileId: z.string().trim().min(1, 'Mentor profile ID is required'),
  availabilityId: z.string().trim().min(1, 'Select an open availability slot'),
  category: z.enum(MENTORSHIP_CATEGORIES),
  topic: z
    .string()
    .trim()
    .min(5, 'Describe your session topic (at least 5 characters)')
    .max(200),
  notes: z.string().trim().max(600).optional(),
  usePlusCredit: z.boolean().optional(),
  conductAccepted: z.literal(true, {
    message: 'Accept the respectful conduct agreement before requesting a session',
  }),
});

export const updateSessionStatusSchema = z
  .object({
    action: z.enum(['accept', 'decline', 'cancel', 'complete', 'no_show', 'dispute']),
    meetingNote: z.string().trim().max(300).optional(),
    reason: z.string().trim().max(600).optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.action === 'dispute' || data.action === 'no_show') && (!data.reason || data.reason.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reason'],
        message: 'Provide a clear reason (at least 5 characters)',
      });
    }
  });

export const createMentorReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(600).default(''),
});

export const adminReviewMentorSchema = z.object({
  status: z.enum(['approved', 'rejected', 'suspended']),
  moderationNote: z.string().trim().max(400).optional(),
});

export const adminResolveSessionSchema = z.object({
  outcome: z.enum(['resolved_completed', 'resolved_cancelled']),
  notes: z.string().trim().min(3, 'Resolution notes are required').max(600),
});

export type CreateMentorProfileInput = z.infer<typeof createMentorProfileSchema>;
export type UpdateMentorProfileInput = z.infer<typeof updateMentorProfileSchema>;
export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionStatusInput = z.infer<typeof updateSessionStatusSchema>;
export type CreateMentorReviewInput = z.infer<typeof createMentorReviewSchema>;
export type AdminReviewMentorInput = z.infer<typeof adminReviewMentorSchema>;

