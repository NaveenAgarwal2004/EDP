import cloudinary from '../config/cloudinary';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export interface UploadResult {
  url: string;
  publicId: string;
}

/**
 * Upload an image buffer to Cloudinary using upload_stream.
 */
export const uploadSingleImage = (
  buffer: Buffer,
  folder: string = env.CLOUDINARY_UPLOAD_FOLDER
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit' }, // Optimize dimensions
          { quality: 'auto', fetch_format: 'auto' },     // Auto compression
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(new ApiError(500, error?.message || 'Failed to upload image to Cloudinary'));
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Upload multiple image buffers (up to 3) in parallel.
 */
export const uploadImages = async (
  buffers: Buffer[],
  folder: string = env.CLOUDINARY_UPLOAD_FOLDER
): Promise<UploadResult[]> => {
  if (buffers.length > 3) {
    throw new ApiError(400, 'Cannot upload more than 3 images per listing');
  }

  const uploadPromises = buffers.map((buf) => uploadSingleImage(buf, folder));
  return Promise.all(uploadPromises);
};

/**
 * Delete images from Cloudinary by public IDs.
 */
export const deleteImages = async (publicIds: string[]): Promise<void> => {
  if (publicIds.length === 0) return;
  try {
    await cloudinary.api.delete_resources(publicIds);
  } catch (error) {
    console.error('Failed to delete images from Cloudinary:', error);
  }
};
