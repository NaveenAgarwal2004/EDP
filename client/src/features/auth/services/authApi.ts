import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type { MentorshipPreference, ProfileVisibility, User } from '@/types/user.types';

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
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

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  section?: string;
  school?: string;
  course?: string;
  semester?: string;
  batch?: string;
  specialization?: string;
  skills?: string[];
  interests?: string[];
  bio?: string;
  avatarUrl?: string;
  mentorshipPreference?: MentorshipPreference;
}

export interface UpdatePrivacyPayload {
  profileVisibility?: ProfileVisibility;
  showPhone?: boolean;
  showEmail?: boolean;
}

export interface DeleteAccountResponseData {
  deletedAt: string;
  retentionNote: string;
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

  updateProfile: async (data: UpdateProfilePayload): Promise<ApiResponse<User>> => {
    const response = await api.patch<ApiResponse<User>>('/auth/profile', data);
    return response.data;
  },

  updatePrivacy: async (data: UpdatePrivacyPayload): Promise<ApiResponse<User>> => {
    const response = await api.patch<ApiResponse<User>>('/auth/privacy', data);
    return response.data;
  },

  deleteAccount: async (password: string): Promise<ApiResponse<DeleteAccountResponseData>> => {
    const response = await api.delete<ApiResponse<DeleteAccountResponseData>>('/auth/account', {
      data: { password },
    });
    return response.data;
  },
};
