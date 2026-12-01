import React from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import type { RentalStatus } from '@/types/rental.types';

const STATUS_MAP: Record<RentalStatus, { label: string; variant: BadgeVariant }> = {
  requested: { label: 'Requested', variant: 'warning' },
  accepted: { label: 'Accepted', variant: 'info' },
  terms_agreed: { label: 'Terms Agreed', variant: 'primary' },
  handover_confirmed: { label: 'Handover Partial', variant: 'info' },
  active: { label: 'Active Rental', variant: 'success' },
  returned: { label: 'Return Pending Verification', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  overdue: { label: 'Overdue', variant: 'danger' },
  disputed: { label: 'Disputed (Under Review)', variant: 'danger' },
};

export const RentalStatusBadge: React.FC<{ status: RentalStatus }> = ({ status }) => {
  const config = STATUS_MAP[status] || { label: status, variant: 'neutral' as BadgeVariant };
  return (
    <Badge variant={config.variant} size="sm" className="font-semibold">
      {config.label}
    </Badge>
  );
};

