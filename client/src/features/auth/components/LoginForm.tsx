import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { loginFormSchema, type LoginFormData } from '@/features/auth/schemas/authSchemas';
import { authApi } from '@/features/auth/services/authApi';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { Input, Button } from '@/components/ui';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const LoginForm: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      const response = await authApi.login({
        email: data.email.toLowerCase().trim(),
        password: data.password,
      });

      if (response.success && response.data) {
        login(response.data.token, response.data.user);
        navigate(from, { replace: true });
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 403) {
          // Unverified email -> redirect to OTP verification
          navigate('/verify-otp', { state: { email: data.email } });
          return;
        }
        if (err.response?.data?.message) {
          setServerError(err.response.data.message);
          return;
        }
      }
      setServerError('Unable to sign in. Please verify your credentials.');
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
        id="login-email"
        label="Campus Email Address"
        type="email"
        autoComplete="email"
        placeholder="e.g. name@jecrcu.edu.in"
        leftIcon={<Mail className="w-4 h-4" />}
        error={errors.email?.message}
        {...register('email')}
      />

      <div className="space-y-1">
        <Input
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          className="w-full py-3"
        >
          Sign In
        </Button>
      </div>

      <p className="text-center text-xs text-slate-500 pt-2">
        Don't have an account yet?{' '}
        <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Create one now
        </Link>
      </p>
    </form>
  );
};
