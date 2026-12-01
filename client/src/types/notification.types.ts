export type NotificationType =
  | 'rental'
  | 'exchange'
  | 'mentorship'
  | 'resource'
  | 'campus_guide'
  | 'membership'
  | 'system';

export interface NotificationItem {
  _id: string;
  recipient: string;
  campus: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationsResponseData {
  items: NotificationItem[];
  unreadCount: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

