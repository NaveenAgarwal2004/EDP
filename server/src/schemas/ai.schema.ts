import { z } from 'zod';

export const listingAssistSchema = z
  .object({
    rawTitle: z.string().trim().max(240).optional(),
    filenameHint: z.string().trim().max(240).optional(),
    ocrText: z.string().trim().max(1500).optional(),
    isbn: z.string().trim().max(24).optional(),
    condition: z.enum(['new', 'like_new', 'good', 'fair']).optional(),
    mrp: z.number().min(0).max(20000).optional(),
  })
  .refine(
    (d) =>
      Boolean(
        (d.rawTitle && d.rawTitle.length >= 2) ||
          (d.filenameHint && d.filenameHint.length >= 2) ||
          (d.ocrText && d.ocrText.length >= 3) ||
          (d.isbn && d.isbn.length >= 10)
      ),
    {
      message: 'Provide at least a rough book title, ISBN, filename, or cover text',
    }
  );

export const searchAssistSchema = z.object({
  query: z.string().trim().min(2, 'Enter at least 2 characters').max(160),
});

export const mentorAssistSchema = z.object({
  goalText: z.string().trim().min(5, 'Describe your mentorship goal (min 5 chars)').max(500),
});

