import { z } from 'zod';

export const createDemandSchema = z.object({
  bookTitle: z.string().min(2, 'Book title must be at least 2 characters').max(150),
  courseCode: z.string().max(20).optional().default(''),
  semester: z.string().max(20).optional().default(''),
  maxBudget: z.number().min(0, 'Budget cannot be negative').nullable().optional(),
});

export type CreateDemandInput = z.infer<typeof createDemandSchema>;
