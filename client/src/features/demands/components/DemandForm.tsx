import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { demandFormSchema, type DemandFormData } from '@/features/demands/schemas/demandSchemas';
import { demandApi } from '@/features/demands/services/demandApi';
import { Input, Select, Button } from '@/components/ui';
import { BookOpen, GraduationCap, IndianRupee, AlertCircle } from 'lucide-react';
import axios from 'axios';

import { trackDemandPostCreated } from '@/lib/analytics';

interface DemandFormProps {
  onSuccess: () => void;
  onCancel?: () => void;
}

const SEMESTER_OPTIONS = [
  { value: '', label: 'Select Semester (Optional)' },
  { value: 'Sem 1', label: 'Semester 1' },
  { value: 'Sem 2', label: 'Semester 2' },
  { value: 'Sem 3', label: 'Semester 3' },
  { value: 'Sem 4', label: 'Semester 4' },
  { value: 'Sem 5', label: 'Semester 5' },
  { value: 'Sem 6', label: 'Semester 6' },
  { value: 'Sem 7', label: 'Semester 7' },
  { value: 'Sem 8', label: 'Semester 8' },
];

export const DemandForm: React.FC<DemandFormProps> = ({ onSuccess, onCancel }) => {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DemandFormData>({
    resolver: zodResolver(demandFormSchema),
    defaultValues: {
      bookTitle: '',
      courseCode: '',
      semester: '',
      maxBudget: null,
    },
  });

  const onSubmit = async (data: DemandFormData) => {
    setServerError(null);
    try {
      await demandApi.createDemand({
        bookTitle: data.bookTitle,
        courseCode: data.courseCode || undefined,
        semester: data.semester || undefined,
        maxBudget: data.maxBudget || undefined,
      });
      trackDemandPostCreated(data.bookTitle, data.courseCode || undefined);
      onSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(err.response?.data?.message || 'Failed to post book request');
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Book Title */}
      <Input
        label="Book Title & Author"
        placeholder="e.g. Operating System Concepts by Silberschatz"
        leftIcon={<BookOpen className="w-4 h-4" />}
        error={errors.bookTitle?.message}
        required
        {...register('bookTitle')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Course Code */}
        <Input
          label="Course Code (Optional)"
          placeholder="e.g. CS301, EC202"
          leftIcon={<GraduationCap className="w-4 h-4" />}
          error={errors.courseCode?.message}
          {...register('courseCode')}
        />

        {/* Semester */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Semester
          </label>
          <Select
            options={SEMESTER_OPTIONS}
            error={errors.semester?.message}
            {...register('semester')}
          />
        </div>
      </div>

      {/* Target Budget */}
      <Input
        type="number"
        label="Maximum Budget in ₹ (Optional)"
        placeholder="e.g. 350 (leave empty if open to offers)"
        leftIcon={<IndianRupee className="w-4 h-4" />}
        error={errors.maxBudget?.message}
        min={0}
        {...register('maxBudget')}
      />

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          Post to Campus Board
        </Button>
      </div>
    </form>
  );
};
