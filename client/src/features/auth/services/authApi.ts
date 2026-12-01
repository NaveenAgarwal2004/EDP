import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type { User } from '@/types/user.types';

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  campus?: string;
  section?: string;
  referredBy?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponseData {
  token: string;
  user: User;
}

export interface SignupResponseData {
  email: string;
  campus: string;
}

export const authApi = {
  signup: async (data: SignupPayload): Promise<ApiResponse<SignupResponseData>> => {
    const response = await api.post<ApiResponse<SignupResponseData>>('/auth/signup', data);
    return response.data;
  },

  verifyOtp: async (data: { email: string; otp: string }): Promise<ApiResponse<AuthResponseData>> => {
    const response = await api.post<ApiResponse<AuthResponseData>>('/auth/verify-otp', data);
    return response.data;
  },

  resendOtp: async (data: { email: string }): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/resend-otp', data);
    return response.data;
  },

  login: async (data: LoginPayload): Promise<ApiResponse<AuthResponseData>> => {
    const response = await api.post<ApiResponse<AuthResponseData>>('/auth/login', data);
    return response.data;
  },

  forgotPassword: async (data: { email: string }): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/forgot-password', data);
    return response.data;
  },

  resetPassword: async (data: { token: string; password: string }): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/reset-password', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },
};
