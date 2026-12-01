import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { apiResponse } from '../utils/apiResponse';
import { uploadImages } from '../services/cloudinary.service';
import { uploadProtectedResourcePdf } from '../integrations/storage/resourceStorage.service';

/**
 * POST /api/v1/upload/images
 * Upload 1-3 images to Cloudinary for a listing.
 */
export const uploadListingImages = async (req: Request, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload');
  }

  if (files.length > 3) {
    throw new ApiError(400, 'You can upload a maximum of 3 images per listing');
  }

  const buffers = files.map((file) => file.buffer);
  const results = await uploadImages(buffers);
  const urls = results.map((r) => r.url);

  res.status(200).json(apiResponse(true, 'Images uploaded successfully', urls));
};

/**
 * POST /api/v1/upload/resource
 * Upload a validated PDF document for Academic Resource Library.
 */
export const uploadResourcePdfHandler = async (req: Request, res: Response): Promise<void> => {
  const file = req.file;
  if (!file) {
    throw new ApiError(400, 'Please upload a valid PDF file');
  }

  const stored = await uploadProtectedResourcePdf(file.buffer, file.originalname);
  res.status(201).json(
    apiResponse(true, 'PDF uploaded securely for moderation review', {
      storagePublicId: stored.storagePublicId,
      storageUrl: stored.storageUrl,
      fileName: file.originalname,
      fileSizeBytes: file.size,
    })
  );
};
