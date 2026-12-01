import React, { useState } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { listingFormSchema, type ListingFormData } from '@/features/listings/schemas/listingSchemas';
import { listingsApi, type BookMetadata } from '@/features/listings/services/listingsApi';
import { Input, Select, Button } from '@/components/ui';
import { IsbnLookupInput } from './IsbnLookupInput';
import { ImageUpload } from './ImageUpload';
import { AiListingAssistPanel } from '@/features/ai';
import type { ListingAssistSuggestion } from '@/types/ai.types';
import { BookOpen, MapPin, Tag, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const CreateListingForm: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      type: 'sell',
      condition: 'Good',
      images: [],
      price: 0,
      isbn: '',
    },
  });

  const selectedType = useWatch({ control, name: 'type' });

  const handleBookFound = (metadata: BookMetadata, foundIsbn: string) => {
    setValue('isbn', foundIsbn);
    if (metadata.title) setValue('title', metadata.title);
    if (metadata.author) setValue('author', metadata.author);
    if (metadata.coverUrl) {
      const currentImages = getValues('images') || [];
      if (currentImages.length < 3 && !currentImages.includes(metadata.coverUrl)) {
        setValue('images', [metadata.coverUrl, ...currentImages]);
      }
    }
  };

  const onSubmit = async (data: ListingFormData) => {
    setServerError(null);
    try {
      const response = await listingsApi.createListing({
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        edition: data.edition,
        courseCode: data.courseCode,
        semester: data.semester,
        condition: data.condition,
        type: data.type,
        price: data.type === 'donate' ? 0 : Number(data.price),
        referenceMrp:
          typeof data.referenceMrp === 'number' && !Number.isNaN(data.referenceMrp)
            ? data.referenceMrp
            : undefined,
        referenceSource: data.referenceSource || undefined,
        rentalRatePeriod: data.type === 'rent' ? data.rentalRatePeriod || 'semester' : undefined,
        location: data.location,
        images: data.images,
      });

      if (response.success && response.data) {
        const id = response.data.id || (response.data as unknown as { _id: string })._id;
        navigate(`/listings/${id}`);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError('Failed to publish listing. Please check the form and try again.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && (
        <div className="flex items-center gap-2 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{serverError}</span>
        </div>
      )}

      {/* ISBN Auto-fill Section */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <IsbnLookupInput onBookFound={handleBookFound} />
        <input type="hidden" {...register('isbn')} />
      </div>

      {/* Selective AI / Deterministic Listing Helper (User Confirmation Required) */}
      <AiListingAssistPanel
        currentTitle={getValues('title')}
        currentIsbn={getValues('isbn')}
        currentCondition={getValues('condition')}
        currentMrp={getValues('referenceMrp')}
        onApplyConfirmed={(draft: ListingAssistSuggestion) => {
          if (draft.title) setValue('title', draft.title);
          if (draft.author) setValue('author', draft.author);
          if (draft.edition) setValue('edition', draft.edition);
          if (draft.courseCode) setValue('courseCode', draft.courseCode);
          if (draft.isbn) setValue('isbn', draft.isbn);
          if (
            selectedType !== 'donate' &&
            typeof draft.suggestedPriceInr === 'number' &&
            draft.suggestedPriceInr > 0
          ) {
            setValue('price', draft.suggestedPriceInr);
          }
        }}
      />

      {/* Core Book Details */}
      <div className="space-y-4">
        <Input
          label="Book Title *"
          placeholder="e.g. Introduction to Algorithms (CLRS)"
          leftIcon={<BookOpen className="w-4 h-4" />}
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Author(s) *"
            placeholder="e.g. Thomas H. Cormen"
            error={errors.author?.message}
            {...register('author')}
          />

          <Input
            label="Edition (Optional)"
            placeholder="e.g. 3rd Edition (2009)"
            error={errors.edition?.message}
            {...register('edition')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Course / Subject Code (Recommended)"
            placeholder="e.g. CS301, EC204"
            helperText="Helps students in your department find it quickly"
            error={errors.courseCode?.message}
            {...register('courseCode')}
          />

          <Select
            label="Semester / Year"
            options={[
              { value: '1st Semester', label: '1st Semester' },
              { value: '2nd Semester', label: '2nd Semester' },
              { value: '3rd Semester', label: '3rd Semester' },
              { value: '4th Semester', label: '4th Semester' },
              { value: '5th Semester', label: '5th Semester' },
              { value: '6th Semester', label: '6th Semester' },
              { value: '7th Semester', label: '7th Semester' },
              { value: '8th Semester', label: '8th Semester' },
              { value: 'General / Reference', label: 'General / Reference' },
            ]}
            error={errors.semester?.message}
            {...register('semester')}
          />
        </div>
      </div>

      {/* Condition & Type Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Book Condition *"
          options={[
            { value: 'New', label: 'New — Crisp, unread or like-new' },
            { value: 'Good', label: 'Good — Minor highlights, clean pages' },
            { value: 'Acceptable', label: 'Acceptable — Worn cover or marked' },
          ]}
          error={errors.condition?.message}
          {...register('condition')}
        />

        {/* Sell vs Rent vs Donate Toggle */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Listing Type *</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setValue('type', 'sell')}
              className={`py-2.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                selectedType === 'sell'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              For Sale
            </button>
            <button
              type="button"
              onClick={() => setValue('type', 'rent')}
              className={`py-2.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                selectedType === 'rent'
                  ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              For Rent
            </button>
            <button
              type="button"
              onClick={() => {
                setValue('type', 'donate');
                setValue('price', 0);
              }}
              className={`py-2.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                selectedType === 'donate'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Donate Free
            </button>
          </div>
          <input type="hidden" {...register('type')} />
        </div>
      </div>

      {/* Price, Rental Period & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={
            selectedType === 'donate'
              ? 'Donation Price (Free)'
              : selectedType === 'rent'
              ? 'Rental Fee (₹) *'
              : 'Selling Price (₹) *'
          }
          type="number"
          min={0}
          disabled={selectedType === 'donate'}
          placeholder={selectedType === 'donate' ? '0' : 'e.g. 250'}
          leftIcon={<Tag className="w-4 h-4" />}
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />

        <Input
          label="Campus Meetup Spot *"
          placeholder="e.g. Central Library, Gate 2, Canteen"
          leftIcon={<MapPin className="w-4 h-4" />}
          helperText="Where you prefer to hand over the book"
          error={errors.location?.message}
          {...register('location')}
        />
      </div>

      {selectedType === 'rent' && (
        <Select
          label="Rental Rate Period"
          options={[
            { value: 'semester', label: 'Per Semester' },
            { value: 'month', label: 'Per Month' },
            { value: 'week', label: 'Per Week' },
          ]}
          error={errors.rentalRatePeriod?.message}
          {...register('rentalRatePeriod')}
        />
      )}

      {/* Optional Verified Reference Price Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <Input
          label="Verified Reference MRP (Optional ₹)"
          type="number"
          min={0}
          placeholder="e.g. 850"
          helperText="Only enter the actual printed cover/catalog MRP"
          error={errors.referenceMrp?.message}
          {...register('referenceMrp', {
            setValueAs: (v) => (v === '' || v === undefined ? undefined : Number(v)),
          })}
        />
        <Input
          label="Reference Source (Optional)"
          placeholder="e.g. Printed Cover MRP, Amazon Catalog"
          error={errors.referenceSource?.message}
          {...register('referenceSource')}
        />
      </div>

      {/* Photos Upload */}
      <Controller
        name="images"
        control={control}
        render={({ field }) => (
          <ImageUpload
            value={field.value || []}
            onChange={(urls) => field.onChange(urls)}
            maxFiles={3}
          />
        )}
      />

      <div className="pt-4 border-t border-slate-200">
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          className="w-full py-3.5 text-base"
        >
          Publish Book Listing
        </Button>
        <p className="text-center text-xs text-slate-400 mt-2">
          Your listing will automatically be active on your campus for 60 days
        </p>
      </div>
    </form>
  );
};
