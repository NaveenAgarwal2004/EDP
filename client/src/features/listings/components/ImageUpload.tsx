import React, { useState, useRef } from 'react';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { Spinner } from '@/components/ui/Spinner';
import { UploadCloud, X, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface ImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value = [],
  onChange,
  maxFiles = 3,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploadError(null);
    const filesArray = Array.from(selectedFiles);

    // Validation
    if (value.length + filesArray.length > maxFiles) {
      setUploadError(`You can only upload up to ${maxFiles} photos per listing`);
      return;
    }

    const invalidSize = filesArray.some((f) => f.size > 5 * 1024 * 1024);
    if (invalidSize) {
      setUploadError('Images must be smaller than 5MB each');
      return;
    }

    const formData = new FormData();
    filesArray.forEach((file) => {
      formData.append('images', file);
    });

    setIsUploading(true);
    try {
      const response = await listingsApi.uploadImages(formData);
      if (response.success && response.data) {
        onChange([...value, ...response.data]);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setUploadError(err.response.data.message);
      } else {
        setUploadError('Failed to upload images. Please try again.');
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const updated = value.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">
          Book Photos ({value.length}/{maxFiles})
        </label>
        <span className="text-xs text-slate-400">Up to 3 photos (Cover, Index, Condition)</span>
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Thumbnails + Add Button Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {value.map((url, idx) => (
          <div
            key={url + idx}
            className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group shadow-sm"
          >
            <img src={url} alt={`Book photo ${idx + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemoveImage(idx)}
              className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-900/70 text-white hover:bg-red-600 transition-colors shadow"
              aria-label="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            {idx === 0 && (
              <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-600 text-white shadow-sm">
                Cover
              </span>
            )}
          </div>
        ))}

        {/* Upload Trigger Box */}
        {value.length < maxFiles && (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/30 transition-all cursor-pointer p-2 text-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-1.5">
                <Spinner size="sm" />
                <span className="text-[11px] text-indigo-600 font-medium">Uploading...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-500 hover:text-indigo-600">
                <UploadCloud className="w-6 h-6 stroke-[1.75]" />
                <span className="text-xs font-semibold">+ Add Photo</span>
                <span className="text-[10px] text-slate-400">Max 5MB</span>
              </div>
            )}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};
