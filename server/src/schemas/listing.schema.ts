import { z } from 'zod';

export const createListingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  author: z
    .string()
    .trim()
    .min(2, 'Author must be at least 2 characters')
    .max(100, 'Author cannot exceed 100 characters'),
  isbn: z.string().trim().optional(),
  edition: z.string().trim().optional(),
  courseCode: z.string().trim().optional(),
  semester: z.string().trim().optional(),
  condition: z.enum(['New', 'Good', 'Acceptable'], {
    message: 'Condition must be New, Good, or Acceptable',
  }),
  type: z.enum(['sell', 'rent'], {
    message: 'Listing type must be sell or rent',
  }),
  price: z
    .number()
    .min(0, 'Price cannot be negative'),
  location: z
    .string()
    .trim()
    .min(2, 'Campus location is required'),
  images: z
    .array(z.string().url('Invalid image URL'))
    .max(3, 'Cannot upload more than 3 images')
    .default([]),
});

export const updateListingSchema = createListingSchema.partial();

export const updateStatusSchema = z.object({
  status: z.enum(['active', 'booked', 'sold', 'expired'], {
    message: 'Invalid status value',
  }),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
