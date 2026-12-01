import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { authApi } from '@/features/auth/services/authApi';
import { MailCheck, RotateCcw, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export const OtpVerifyPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const initialEmail = (location.state as { email?: string })?.email || '';
  const [email, setEmail] = useState<string>(initialEmail);
  const [otp, setOtp] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<number>(60);

  // 60-second countdown for resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !otp.trim() || otp.trim().length !== 6) {
      setErrorMessage('Please enter the full 6-digit code sent to your email.');
      return;
    }

    setErrorMessage(null);
    setIsVerifying(true);

    try {
      const response = await authApi.verifyOtp({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (response.success && response.data) {
        login(response.data.token, response.data.user);
        navigate('/', { replace: true });
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else {
        setErrorMessage('Failed to verify OTP. Please check the code and try again.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email.trim()) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsResending(true);

    try {
      const response = await authApi.resendOtp({ email: email.trim().toLowerCase() });
      if (response.success) {
        setSuccessMessage('A fresh verification code has been sent to your email.');
        setCooldown(60);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else {
        setErrorMessage('Could not resend OTP. Please try again later.');
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto my-12 sm:my-20 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
              <MailCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Check Your Email</h1>
            <p className="text-sm text-slate-500">
              We sent a 6-digit verification code to <br />
              <strong className="text-slate-800">{email || 'your campus email'}</strong>
            </p>
          </div>

          {errorMessage && (
            <div className="flex items-center gap-2 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            {!initialEmail && (
              <Input
                label="Campus Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@jecrcu.edu.in"
                required
              />
            )}

            <div className="space-y-1.5">
              <label htmlFor="otp-input" className="block text-xs font-semibold text-slate-700 text-center">
                Enter 6-Digit Code
              </label>
              <input
                id="otp-input"
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="• • • • • •"
                autoFocus
                className="w-full text-center tracking-[0.5em] font-mono text-2xl py-3 border border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none text-slate-800 transition-colors"
              />
              <p className="text-xs text-slate-400 text-center pt-1">Valid for 10 minutes</p>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isVerifying}
              className="w-full py-3"
            >
              Verify & Enter Marketplace
            </Button>
          </form>

          {/* Resend Action */}
          <div className="pt-2 text-center space-y-2">
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Code'}
            </button>
            <p className="text-xs text-slate-400">
              Limit: 3 requests per hour
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 text-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Wrong email? Sign up with another address
            </Link>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
