import React from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import type { MentorshipSessionStatus } from '@/types/mentorship.types';

const SESSION_STATUS_MAP: Record<
  MentorshipSessionStatus,
  { label: string; variant: BadgeVariant }
> = {
  requested: { label: 'Requested', variant: 'warning' },
  accepted: { label: 'Accepted', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  declined: { label: 'Declined', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  no_show: { label: 'No-Show', variant: 'danger' },
  disputed: { label: 'Disputed (Under Review)', variant: 'danger' },
};

export const SessionStatusBadge: React.FC<{ status: MentorshipSessionStatus }> = ({ status }) => {
  const cfg = SESSION_STATUS_MAP[status] || { label: status, variant: 'neutral' as BadgeVariant };
  return (
    <Badge variant={cfg.variant} size="sm" className="font-semibold">
      {cfg.label}
    </Badge>
  );
};

