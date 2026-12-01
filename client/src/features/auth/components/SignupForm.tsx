import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { signupFormSchema, type SignupFormData } from '@/features/auth/schemas/authSchemas';
import { authApi } from '@/features/auth/services/authApi';
import { Input, Button } from '@/components/ui';
import { Mail, Lock, User as UserIcon, Phone, GraduationCap, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const SignupForm: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupFormSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setServerError(null);
    try {
      const response = await authApi.signup({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        section: data.section,
      });

      if (response.success) {
        navigate('/verify-otp', { state: { email: data.email } });
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError('Something went wrong during signup. Please try again.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="flex items-center gap-2 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{serverError}</span>
        </div>
      )}

      <Input
        id="signup-name"
        label="Full Name"
        autoComplete="name"
        placeholder="e.g. Rahul Sharma"
        leftIcon={<UserIcon className="w-4 h-4" />}
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        id="signup-email"
        label="Campus Email Address"
        type="email"
        autoComplete="email"
        placeholder="e.g. rahul.sharma@jecrcu.edu.in"
        helperText="Requires your @jecrcu.edu.in email. Verification confirms inbox access."
        leftIcon={<Mail className="w-4 h-4" />}
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        id="signup-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters (1 letter, 1 number)"
        leftIcon={<Lock className="w-4 h-4" />}
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          id="signup-phone"
          label="WhatsApp Phone (Optional)"
          type="tel"
          autoComplete="tel"
          placeholder="9876543210"
          helperText="For buyers to contact you directly"
          leftIcon={<Phone className="w-4 h-4" />}
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          id="signup-section"
          label="Branch / Section (Optional)"
          autoComplete="organization-title"
          placeholder="e.g. MCA-E1"
          leftIcon={<GraduationCap className="w-4 h-4" />}
          error={errors.section?.message}
          {...register('section')}
        />
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          className="w-full py-3"
        >
          Create Account & Send Verification Code
        </Button>
      </div>

      <p className="text-center text-xs text-slate-500 pt-2">
        Already have a campus account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Sign In
        </Link>
      </p>
    </form>
  );
};
