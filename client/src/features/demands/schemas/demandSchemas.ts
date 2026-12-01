import { z } from 'zod';

export const demandFormSchema = z.object({
  bookTitle: z.string().min(2, 'Book title must be at least 2 characters').max(150),
  courseCode: z.string().max(20).optional(),
  semester: z.string().max(20).optional(),
  maxBudget: z.coerce
    .number()
    .min(0, 'Budget cannot be negative')
    .optional()
    .nullable(),
});

export type DemandFormData = z.infer<typeof demandFormSchema>;
