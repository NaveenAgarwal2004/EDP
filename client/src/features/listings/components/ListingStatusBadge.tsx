import React from 'react';
import { Badge, type BadgeProps } from '@/components/ui';

export interface ListingStatusBadgeProps {
  status: 'active' | 'sold' | 'expired' | 'booked' | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const ListingStatusBadge: React.FC<ListingStatusBadgeProps> = ({
  status,
  className = '',
  size = 'sm',
}) => {
  const normalized = status.toLowerCase();

  const variantMap: Record<string, BadgeProps['variant']> = {
    active: 'success',
    sold: 'danger',
    expired: 'neutral',
    booked: 'warning',
  };

  const labelMap: Record<string, string> = {
    active: 'Active',
    sold: 'Sold',
    expired: 'Expired',
    booked: 'Reserved',
  };

  return (
    <Badge
      variant={variantMap[normalized] || 'neutral'}
      size={size}
      className={`font-semibold tracking-wide ${className}`}
    >
      {labelMap[normalized] || status.toUpperCase()}
    </Badge>
  );
};
