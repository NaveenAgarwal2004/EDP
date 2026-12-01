import { z } from 'zod';

const ALLOWED_IMAGE_HOSTS = [
  'res.cloudinary.com',
  'covers.openlibrary.org',
];

const isTrustedImageUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_IMAGE_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
};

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
  isbn: z.string().trim().max(32).optional(),
  edition: z.string().trim().max(80).optional(),
  courseCode: z.string().trim().max(30).optional(),
  semester: z.string().trim().max(40).optional(),
  condition: z.enum(['New', 'Good', 'Acceptable'], {
    message: 'Condition must be New, Good, or Acceptable',
  }),
  type: z.enum(['sell', 'rent'], {
    message: 'Listing type must be sell or rent',
  }),
  price: z.number().min(0, 'Price cannot be negative').max(50000, 'Price exceeds allowed limit'),
  location: z.string().trim().min(2, 'Campus location is required').max(150),
  images: z
    .array(
      z
        .string()
        .url('Invalid image URL')
        .refine(isTrustedImageUrl, 'Image URLs must come from trusted upload or Open Library hosts')
    )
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
