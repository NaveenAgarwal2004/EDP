import { z } from 'zod';

export const RESOURCE_CATEGORIES = [
  'original notes',
  'study guides',
  'authorized practice questions',
  'programming examples',
  'roadmaps',
  'project resources',
  'references',
  'senior insights',
] as const;

export const RESOURCE_SHARING_RIGHTS = [
  'original_author',
  'cc_open',
  'institutional_permitted',
] as const;

export const RESOURCE_REPORT_REASONS = [
  'copyright_infringement',
  'pirated_textbook',
  'confidential_exam',
  'inappropriate_content',
  'broken_or_spam',
] as const;

const isSafeExternalHttpsUrl = (raw: string): boolean => {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export const createResourceSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(180),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1000),
    course: z.string().trim().min(2, 'Course code/program is required').max(40),
    semester: z.string().trim().max(40).optional(),
    subject: z.string().trim().min(2, 'Subject name is required').max(120),
    category: z.enum(RESOURCE_CATEGORIES),
    accessLevel: z.enum(['free', 'plus']).default('free'),
    sourceType: z.enum(['pdf', 'link']),
    storagePublicId: z.string().trim().max(300).optional(),
    storageUrl: z.string().trim().max(500).optional(),
    externalUrl: z.string().trim().max(500).optional(),
    fileName: z.string().trim().max(200).optional(),
    fileSizeBytes: z.number().int().min(0).max(10 * 1024 * 1024).optional(),
    attribution: z.string().trim().min(2, 'Author or source attribution is required').max(160),
    sharingRights: z.enum(RESOURCE_SHARING_RIGHTS),
    copyrightConfirmed: z.literal(true, {
      message: 'You must confirm sharing rights and exclude pirated/confidential content',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.sourceType === 'pdf') {
      if (!data.storagePublicId || data.storagePublicId.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['storagePublicId'],
          message: 'Upload a validated PDF file first',
        });
      }
    } else {
      if (!data.externalUrl || !isSafeExternalHttpsUrl(data.externalUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['externalUrl'],
          message: 'Provide a valid public HTTPS URL for link resources',
        });
      }
    }
  });

export const createResourceReportSchema = z.object({
  reason: z.enum(RESOURCE_REPORT_REASONS),
  details: z.string().trim().max(600).default(''),
});

export const adminReviewResourceSchema = z.object({
  status: z.enum(['approved', 'rejected', 'taken_down']),
  moderationNote: z.string().trim().max(400).optional(),
  takedownReason: z.string().trim().max(500).optional(),
});

export const adminResolveResourceReportSchema = z.object({
  status: z.enum(['taken_down', 'dismissed']),
  resolutionNote: z.string().trim().min(3, 'Resolution note is required').max(400),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type CreateResourceReportInput = z.infer<typeof createResourceReportSchema>;
export type AdminReviewResourceInput = z.infer<typeof adminReviewResourceSchema>;
export type AdminResolveResourceReportInput = z.infer<typeof adminResolveResourceReportSchema>;

