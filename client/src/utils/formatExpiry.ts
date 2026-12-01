/**
 * Formats a listing's expiration date into a friendly countdown string.
 */
export interface ExpiryDetails {
  daysLeft: number;
  label: string;
  isUrgent: boolean;
  isExpired: boolean;
}

export const getExpiryDetails = (expiresAt: string | Date | undefined | null): ExpiryDetails => {
  if (!expiresAt) {
    return { daysLeft: 0, label: 'No expiry date', isUrgent: false, isExpired: false };
  }

  const expDate = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  const now = new Date();
  const diffTime = expDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return {
      daysLeft: 0,
      label: 'Expired',
      isUrgent: true,
      isExpired: true,
    };
  }

  if (diffDays === 1) {
    return {
      daysLeft: 1,
      label: 'Expires tomorrow',
      isUrgent: true,
      isExpired: false,
    };
  }

  return {
    daysLeft: diffDays,
    label: `Expires in ${diffDays} days`,
    isUrgent: diffDays <= 7,
    isExpired: false,
  };
};

export const formatExpiry = (expiresAt: string | Date | undefined | null): string => {
  return getExpiryDetails(expiresAt).label;
};

export default formatExpiry;
