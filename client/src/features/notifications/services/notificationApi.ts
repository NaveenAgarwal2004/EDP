import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  NotificationItem,
  NotificationsResponseData,
} from '@/types/notification.types';

export const notificationApi = {
  getNotifications: async (params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<ApiResponse<NotificationsResponseData>> => {
    const res = await api.get('/notifications', { params });
    return res.data;
  },

  markAsRead: async (id: string): Promise<ApiResponse<NotificationItem>> => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },

  markAllRead: async (): Promise<ApiResponse<{ modifiedCount: number }>> => {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },
};

