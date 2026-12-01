import { z } from 'zod';

export const listingFormSchema = z
  .object({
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
      message: 'Please choose the condition of your book',
    }),
    type: z.enum(['sell', 'rent', 'donate'], {
      message: 'Please choose sell, rent, or donate',
    }),
    price: z
      .number({ message: 'Price must be a valid number' })
      .min(0, 'Price cannot be negative')
      .max(50000, 'Price exceeds maximum limit'),
    referenceMrp: z
      .number()
      .min(0, 'Reference MRP cannot be negative')
      .max(50000, 'Reference MRP exceeds maximum limit')
      .optional(),
    referenceSource: z.string().trim().max(80).optional(),
    rentalRatePeriod: z.enum(['semester', 'month', 'week']).optional(),
    location: z
      .string()
      .trim()
      .min(2, 'Please enter a campus exchange location (e.g. Library block)'),
    images: z.array(z.string()).max(3, 'Cannot upload more than 3 photos'),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'donate' && data.price !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['price'],
        message: 'Donation listings must have a price of ₹0',
      });
    }
    if (
      data.referenceMrp !== undefined &&
      !Number.isNaN(data.referenceMrp) &&
      data.referenceMrp > 0 &&
      (!data.referenceSource || data.referenceSource.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['referenceSource'],
        message: 'Specify a verified source (e.g. Printed Cover MRP) for Reference MRP',
      });
    }
  });

export type ListingFormData = z.infer<typeof listingFormSchema>;
