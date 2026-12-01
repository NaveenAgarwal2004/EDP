import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Input, Button } from '@/components/ui';
import { resetPasswordFormSchema, type ResetPasswordFormData } from '@/features/auth/schemas/authSchemas';
import { authApi } from '@/features/auth/services/authApi';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordFormSchema),
  });

  if (!token) {
    return (
      <PageWrapper>
        <div className="max-w-md mx-auto my-16 px-4">
          <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Invalid Password Reset Link</h1>
            <p className="text-xs text-slate-500">
              This reset link is missing a security token or has already expired. Please request a new link.
            </p>
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium text-xs hover:bg-indigo-700"
            >
              Request New Reset Link
            </Link>
          </div>
        </div>
      </PageWrapper>
    );
  }

  const onSubmit = async (data: ResetPasswordFormData) => {
    setServerError(null);
    try {
      const response = await authApi.resetPassword({
        token,
        password: data.password,
      });

      if (response.success) {
        setIsSuccess(true);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError('Failed to reset password. The link may have expired.');
      }
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto my-12 sm:my-20 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Set New Password</h1>
            <p className="text-sm text-slate-500">
              Create a new secure password for your campus account
            </p>
          </div>

          {serverError && (
            <div className="flex items-center gap-2 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{serverError}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="space-y-5 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-slate-900 text-base">Password Reset Successfully</h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  You can now sign in to CampusBookExchange with your new password.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate('/login')}
                className="w-full py-2.5"
              >
                Continue to Sign In
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                placeholder="At least 8 characters"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirm New Password"
                type="password"
                placeholder="Re-enter your new password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                className="w-full py-3"
              >
                Update Password
              </Button>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Cancel and Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
