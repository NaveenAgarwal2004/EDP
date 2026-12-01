import crypto from 'crypto';
import cloudinary from '../../config/cloudinary';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';

export interface ProtectedPdfUploadResult {
  storagePublicId: string;
  storageUrl: string;
}

/**
 * Upload validated academic PDF bytes using Cloudinary authenticated/private delivery.
 */
export const uploadProtectedResourcePdf = (
  buffer: Buffer,
  fileName: string
): Promise<ProtectedPdfUploadResult> => {
  const safeBaseName = fileName
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.CLOUDINARY_UPLOAD_FOLDER}/resources`,
        resource_type: 'raw',
        type: 'authenticated',
        public_id: `${safeBaseName || 'resource'}-${Date.now()}`,
      },
      (error, result) => {
        if (error || !result) {
          reject(new ApiError(500, error?.message || 'Failed to store PDF document'));
        } else {
          resolve({
            storagePublicId: result.public_id,
            storageUrl: result.secure_url,
          });
        }
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Issue a short-lived HMAC-signed download token bound to resourceId, userId, and expiry.
 */
export const createSignedAccessToken = (
  resourceId: string,
  userId: string,
  ttlSeconds = 120
): { accessPath: string; expiresAt: string; token: string } => {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(`${resourceId}:${userId}:${exp}`)
    .digest('hex');

  const accessPath = `/api/v1/resources/${resourceId}/download?uid=${encodeURIComponent(
    userId
  )}&exp=${exp}&sig=${sig}`;

  return {
    accessPath,
    expiresAt: new Date(exp * 1000).toISOString(),
    token: sig,
  };
};

export const verifySignedAccessToken = (
  resourceId: string,
  uid: string,
  expStr: string,
  sig: string
): boolean => {
  const exp = Number(expStr);
  if (!uid || !sig || Number.isNaN(exp)) return false;
  if (exp < Math.floor(Date.now() / 1000)) return false;

  const expected = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(`${resourceId}:${uid}:${exp}`)
    .digest('hex');

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

export const resolveProtectedTargetUrl = (
  sourceType: 'pdf' | 'link',
  storagePublicId?: string,
  storageUrl?: string,
  externalUrl?: string
): string => {
  if (sourceType === 'link') {
    if (!externalUrl) throw new ApiError(404, 'External link missing');
    return externalUrl;
  }

  if (storagePublicId) {
    try {
      const expiresAt = Math.floor(Date.now() / 1000) + 120;
      const signed = cloudinary.utils.private_download_url(storagePublicId, 'pdf', {
        resource_type: 'raw',
        type: 'authenticated',
        expires_at: expiresAt,
      });
      if (signed) return signed;
    } catch {
      // Fallback to stored Cloudinary secure_url only when private helper isn't mocked/configured
    }
  }

  if (!storageUrl) {
    throw new ApiError(404, 'Protected file location missing');
  }
  return storageUrl;
};

