import { z } from 'zod';

const ALLOWED_IMAGE_HOSTS = [
  'res.cloudinary.com',
  'covers.openlibrary.org',
];

export const isTrustedImageUrl = (rawUrl: string): boolean => {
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

export const trustedImageArraySchema = z
  .array(
    z
      .string()
      .url('Invalid image URL')
      .refine(isTrustedImageUrl, 'Image URLs must come from trusted upload or Open Library hosts')
  )
  .max(3, 'Cannot upload more than 3 images');

const baseListingShape = z.object({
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
  type: z.enum(['sell', 'rent', 'donate'], {
    message: 'Listing type must be sell, rent, or donate',
  }),
  price: z.number().min(0, 'Price cannot be negative').max(50000, 'Price exceeds allowed limit'),
  referenceMrp: z
    .number()
    .min(0, 'Reference MRP cannot be negative')
    .max(50000, 'Reference MRP exceeds allowed limit')
    .optional(),
  referenceSource: z.string().trim().max(80).optional(),
  rentalRatePeriod: z.enum(['semester', 'month', 'week']).optional(),
  location: z.string().trim().min(2, 'Campus location is required').max(150),
  images: trustedImageArraySchema.default([]),
});

export const createListingSchema = baseListingShape.superRefine((data, ctx) => {
  if (data.type === 'donate' && data.price !== 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['price'],
      message: 'Donation listings must have a price of 0',
    });
  }
  if (
    data.referenceMrp !== undefined &&
    data.referenceMrp > 0 &&
    (!data.referenceSource || data.referenceSource.trim().length < 2)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['referenceSource'],
      message: 'Specify a verified reference source when providing Reference MRP',
    });
  }
});

export const updateListingSchema = baseListingShape.partial().superRefine((data, ctx) => {
  if (data.type === 'donate' && data.price !== undefined && data.price !== 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['price'],
      message: 'Donation listings must have a price of 0',
    });
  }
  if (
    data.referenceMrp !== undefined &&
    data.referenceMrp > 0 &&
    data.referenceSource !== undefined &&
    data.referenceSource.trim().length < 2
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['referenceSource'],
      message: 'Specify a verified reference source when providing Reference MRP',
    });
  }
});

export const updateStatusSchema = z.object({
  status: z.enum(['active', 'booked', 'sold', 'expired'], {
    message: 'Invalid status value',
  }),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
