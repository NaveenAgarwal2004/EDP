import React, { useState } from 'react';
import { listingsApi, type BookMetadata } from '@/features/listings/services/listingsApi';
import { Input, Button } from '@/components/ui';
import { Barcode, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface IsbnLookupInputProps {
  onBookFound: (book: BookMetadata, isbn: string) => void;
  defaultValue?: string;
}

export const IsbnLookupInput: React.FC<IsbnLookupInputProps> = ({
  onBookFound,
  defaultValue = '',
}) => {
  const [isbn, setIsbn] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const handleLookup = async () => {
    const cleanIsbn = isbn.replace(/[-\s]/g, '').trim();
    if (!cleanIsbn) {
      setLookupMessage({
        type: 'error',
        text: 'Please enter a 10 or 13-digit ISBN number first.',
      });
      return;
    }

    setIsLoading(true);
    setLookupMessage(null);

    try {
      const response = await listingsApi.fetchByIsbn(cleanIsbn);
      if (response.success && response.data) {
        onBookFound(response.data, cleanIsbn);
        setLookupMessage({
          type: 'success',
          text: `Found: "${response.data.title}" by ${response.data.author}. Details auto-filled!`,
        });
      } else {
        setLookupMessage({
          type: 'info',
          text: "Book not found in Open Library. Don't worry, you can enter the title and author manually below.",
        });
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setLookupMessage({
          type: 'info',
          text: "Book not found in catalog. You can type in the title and author manually below.",
        });
      } else {
        setLookupMessage({
          type: 'error',
          text: 'Unable to reach the book catalog. Please enter details manually.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <Input
            label="ISBN Number (Optional — Auto-fills Book Info)"
            placeholder="e.g. 9780131103627 or 0131103628"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            leftIcon={<Barcode className="w-4 h-4" />}
            helperText="Found on the back cover barcode or copyright page"
          />
        </div>
        <div className="sm:self-end pb-0.5">
          <Button
            type="button"
            variant="secondary"
            onClick={handleLookup}
            isLoading={isLoading}
            leftIcon={<Search className="w-4 h-4 text-indigo-600" />}
            className="w-full sm:w-auto text-xs py-2.5 h-[42px]"
          >
            Auto-fill Details
          </Button>
        </div>
      </div>

      {lookupMessage && (
        <div
          className={`flex items-start gap-2 p-3 text-xs rounded-lg border ${
            lookupMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : lookupMessage.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-indigo-50 text-indigo-800 border-indigo-200'
          }`}
        >
          {lookupMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          )}
          <span>{lookupMessage.text}</span>
        </div>
      )}
    </div>
  );
};
