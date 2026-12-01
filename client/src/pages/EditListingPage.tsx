import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Helmet } from 'react-helmet-async';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { listingFormSchema, type ListingFormData } from '@/features/listings/schemas/listingSchemas';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { Input, Select, Button } from '@/components/ui';
import { ImageUpload } from '@/features/listings/components/ImageUpload';
import { BookOpen, MapPin, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isLoadingListing, setIsLoadingListing] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      images: [],
    },
  });

  useEffect(() => {
    if (!id) return;

    listingsApi
      .getListingById(id)
      .then((res) => {
        const listing = res.data;
        const listerId = listing.lister?.id || (listing.lister as any)?._id;

        // Verify ownership
        if (user && listerId && user.id !== listerId) {
          navigate('/dashboard');
          return;
        }

        reset({
          title: listing.title,
          author: listing.author,
          isbn: listing.isbn || '',
          edition: listing.edition || '',
          courseCode: listing.courseCode || '',
          semester: listing.semester || '',
          condition: listing.condition,
          type: listing.type,
          price: listing.price,
          location: listing.location,
          images: listing.images || [],
        });
      })
      .catch(() => {
        setServerError('Could not fetch listing details');
      })
      .finally(() => {
        setIsLoadingListing(false);
      });
  }, [id, user, reset, navigate]);

  const onSubmit = async (data: ListingFormData) => {
    if (!id) return;
    setServerError(null);

    try {
      await listingsApi.updateListing(id, {
        title: data.title,
        author: data.author,
        isbn: data.isbn || undefined,
        edition: data.edition || undefined,
        courseCode: data.courseCode || undefined,
        semester: data.semester || undefined,
        condition: data.condition,
        type: data.type,
        price: data.price,
        location: data.location,
        images: data.images,
      });

      navigate(`/listings/${id}`);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(err.response?.data?.message || 'Failed to update listing');
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    }
  };

  if (isLoadingListing) {
    return (
      <PageWrapper>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading textbook details...</p>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Helmet>
        <title>Edit Listing — CampusBookExchange</title>
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Edit Book Listing
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Update pricing, condition notes, photos, or meetup spot for your book.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {serverError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Photos Upload */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Book Photos (Up to 3)
              </label>
              <Controller
                control={control}
                name="images"
                render={({ field }) => (
                  <ImageUpload
                    value={field.value}
                    onChange={(urls) => field.onChange(urls)}
                    maxFiles={3}
                  />
                )}
              />
              {errors.images && (
                <p className="text-xs text-red-600">{errors.images.message}</p>
              )}
            </div>

            {/* Title & Author */}
            <div className="space-y-4">
              <Input
                label="Book Title"
                placeholder="e.g. Introduction to Algorithms"
                leftIcon={<BookOpen className="w-4 h-4" />}
                error={errors.title?.message}
                required
                {...register('title')}
              />

              <Input
                label="Author(s)"
                placeholder="e.g. Cormen, Leiserson, Rivest, Stein"
                error={errors.author?.message}
                required
                {...register('author')}
              />
            </div>

            {/* ISBN & Edition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="ISBN (Optional)"
                placeholder="e.g. 9780262033848"
                error={errors.isbn?.message}
                {...register('isbn')}
              />

              <Input
                label="Edition (Optional)"
                placeholder="e.g. 3rd Edition (2009)"
                error={errors.edition?.message}
                {...register('edition')}
              />
            </div>

            {/* Course Code & Semester */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Course Code (Optional)"
                placeholder="e.g. CS301, EC202"
                error={errors.courseCode?.message}
                {...register('courseCode')}
              />

              <Input
                label="Semester (Optional)"
                placeholder="e.g. 3rd Sem"
                error={errors.semester?.message}
                {...register('semester')}
              />
            </div>

            {/* Condition, Type, Price */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Condition <span className="text-red-500">*</span>
                </label>
                <Select
                  options={[
                    { value: 'New', label: 'New / Like New' },
                    { value: 'Good', label: 'Good' },
                    { value: 'Acceptable', label: 'Acceptable' },
                  ]}
                  error={errors.condition?.message}
                  {...register('condition')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Listing Type <span className="text-red-500">*</span>
                </label>
                <Select
                  options={[
                    { value: 'sell', label: 'For Sale' },
                    { value: 'rent', label: 'For Rent (Semester)' },
                  ]}
                  error={errors.type?.message}
                  {...register('type')}
                />
              </div>

              <Input
                type="number"
                label="Price (₹)"
                placeholder="e.g. 350"
                error={errors.price?.message}
                required
                min={0}
                {...register('price', { valueAsNumber: true })}
              />
            </div>

            {/* Location */}
            <Input
              label="Campus Meetup Spot"
              placeholder="e.g. Central Library 1st Floor / Canteen"
              leftIcon={<MapPin className="w-4 h-4" />}
              error={errors.location?.message}
              required
              {...register('location')}
            />

            {/* Submit Toolbar */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};
