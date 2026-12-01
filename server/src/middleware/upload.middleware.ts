import multer, { FileFilterCallback } from 'multer';
import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Invalid image format. Only JPEG, PNG, and WebP are allowed.'));
  }
};

const hasValidImageSignature = (buf: Buffer): boolean => {
  if (buf.length < 12) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return true;
  }
  // WebP: "RIFF".... "WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
};

export const hasValidPdfSignature = (buf: Buffer): boolean => {
  if (buf.length < 8) return false;
  return buf.subarray(0, 5).toString('ascii') === '%PDF-';
};

const storage = multer.memoryStorage();

const multerUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max per image
    files: 3,                  // Up to 3 images per listing
  },
  fileFilter,
}).array('images', 3);

export const uploadMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  multerUpload(req, res, (err) => {
    if (err) {
      next(err);
      return;
    }

    const files = (req.files as Express.Multer.File[]) || [];
    for (const file of files) {
      if (!hasValidImageSignature(file.buffer)) {
        next(new ApiError(400, 'Uploaded file content does not match a valid JPEG, PNG, or WebP image'));
        return;
      }
    }

    next();
  });
};

const multerPdfUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max per PDF
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new ApiError(400, 'Invalid document format. Only PDF files are allowed.'));
    }
  },
}).single('file');

export const uploadResourcePdfMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  multerPdfUpload(req, res, (err) => {
    if (err) {
      next(err);
      return;
    }

    const file = req.file;
    if (!file) {
      next(new ApiError(400, 'Please attach a PDF file'));
      return;
    }

    if (!hasValidPdfSignature(file.buffer)) {
      next(new ApiError(400, 'Uploaded file content does not match a valid PDF signature (%PDF-)'));
      return;
    }

    next();
  });
};
