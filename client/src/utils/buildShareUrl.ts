/**
 * Builds the canonical shareable URL for a listing or application route.
 */
export const buildShareUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl =
    (import.meta.env.VITE_APP_URL as string | undefined) ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://campusbookexchange.in');

  return `${baseUrl.replace(/\/$/, '')}${cleanPath}`;
};

export const buildListingShareUrl = (listingId: string): string => {
  return buildShareUrl(`/listings/${listingId}`);
};

export default buildShareUrl;
