import { z } from 'zod';

export const listingFormSchema = z.object({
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
  type: z.enum(['sell', 'rent'], {
    message: 'Please choose sell or rent',
  }),
  price: z
    .number({ message: 'Price must be a valid number' })
    .min(0, 'Price cannot be negative'),
  location: z
    .string()
    .trim()
    .min(2, 'Please enter a campus exchange location (e.g. Library block)'),
  images: z.array(z.string()).max(3, 'Cannot upload more than 3 photos'),
});

export type ListingFormData = z.infer<typeof listingFormSchema>;
