import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  authApi,
  type SignupPayload,
  type LoginPayload,
} from '../services/authApi';
import { useAuth } from './AuthContext';

export const useLogin = () => {
  const { login } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (res) => {
      if (res.success && res.data) {
        login(res.data.token, res.data.user);
        queryClient.invalidateQueries();
      }
    },
  });
};

export const useSignup = () => {
  return useMutation({
    mutationFn: (payload: SignupPayload) => authApi.signup(payload),
  });
};

export const useVerifyOtp = () => {
  const { login } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { email: string; otp: string }) => authApi.verifyOtp(payload),
    onSuccess: (res) => {
      if (res.success && res.data) {
        login(res.data.token, res.data.user);
        queryClient.invalidateQueries();
      }
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (payload: { email: string }) => authApi.forgotPassword(payload),
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: (payload: { token: string; password: string }) => authApi.resetPassword(payload),
  });
};
