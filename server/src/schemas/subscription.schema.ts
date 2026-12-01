import { z } from 'zod';

export const grantPilotMembershipSchema = z.object({
  email: z.string().trim().email('Provide a valid verified student email'),
  durationDays: z.number().int().min(1).max(90).default(30),
  credits: z.number().int().min(0).max(10).default(2),
  reason: z
    .string()
    .trim()
    .min(5, 'Audit reason must be at least 5 characters')
    .max(300),
});

export const revokeMembershipSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, 'Revocation reason must be at least 5 characters')
    .max(300),
});

export type GrantPilotMembershipInput = z.infer<typeof grantPilotMembershipSchema>;
export type RevokeMembershipInput = z.infer<typeof revokeMembershipSchema>;

