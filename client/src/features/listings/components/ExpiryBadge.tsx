import React, { useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface ExpiryBadgeProps {
  expiresAt: string | Date;
  onRenewClick?: () => void;
  className?: string;
}

export const ExpiryBadge: React.FC<ExpiryBadgeProps> = ({
  expiresAt,
  onRenewClick,
  className = '',
}) => {
  const [now] = useState(() => Date.now());
  const targetDate = new Date(expiresAt).getTime();
  const diffHours = Math.ceil((targetDate - now) / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffHours / 24);

  if (diffHours <= 0) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-semibold text-red-600 ${className}`}>
        <span>Expired</span>
        {onRenewClick && (
          <button
            type="button"
            onClick={onRenewClick}
            className="underline hover:text-red-700 ml-1 font-bold"
          >
            Renew now
          </button>
        )}
      </span>
    );
  }

  if (diffDays < 7) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium text-red-500 ${className}`}>
        <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
        <span>
          Expires in {diffDays} {diffDays === 1 ? 'day' : 'days'}
        </span>
        {onRenewClick && (
          <button
            type="button"
            onClick={onRenewClick}
            className="underline hover:text-red-700 ml-1 font-bold"
          >
            — Renew
          </button>
        )}
      </span>
    );
  }

  if (diffDays <= 15) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium text-amber-600 ${className}`}>
        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <span>Expires in {diffDays} days ⚠</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 text-xs text-slate-500 ${className}`}>
      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <span>Expires in {diffDays} days</span>
    </span>
  );
};
