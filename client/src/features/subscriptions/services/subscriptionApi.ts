import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AdminAuditLogItem,
  MembershipPlan,
  MyMembershipSummary,
  UserMembership,
} from '@/types/subscription.types';

export const subscriptionApi = {
  getPlans: async (): Promise<ApiResponse<MembershipPlan[]>> => {
    const response = await api.get<ApiResponse<MembershipPlan[]>>('/subscriptions/plans');
    return response.data;
  },

  getMyMembership: async (): Promise<ApiResponse<MyMembershipSummary>> => {
    const response = await api.get<ApiResponse<MyMembershipSummary>>('/subscriptions/me');
    return response.data;
  },

  adminGetSubscriptions: async (params?: {
    campus?: string;
  }): Promise<ApiResponse<{ memberships: UserMembership[]; auditLogs: AdminAuditLogItem[] }>> => {
    const response = await api.get('/admin/subscriptions', { params });
    return response.data;
  },

  adminGrantPilot: async (payload: {
    email: string;
    durationDays: number;
    credits: number;
    reason: string;
  }): Promise<ApiResponse<UserMembership>> => {
    const response = await api.post('/admin/subscriptions/grant', payload);
    return response.data;
  },

  adminRevokePilot: async (
    membershipId: string,
    payload: { reason: string }
  ): Promise<ApiResponse<UserMembership>> => {
    const response = await api.patch(`/admin/subscriptions/${membershipId}/revoke`, payload);
    return response.data;
  },
};

