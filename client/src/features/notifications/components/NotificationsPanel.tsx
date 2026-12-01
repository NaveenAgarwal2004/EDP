import React from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react';
import type { NotificationItem } from '@/types/notification.types';

interface NotificationsPanelProps {
  items: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  isMarkingAll: boolean;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  items,
  unreadCount,
  isLoading,
  onMarkRead,
  onMarkAllRead,
  isMarkingAll,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-white border border-slate-200 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">Campus Activity Notifications</h2>
          <Badge variant={unreadCount > 0 ? 'primary' : 'neutral'} size="sm">
            {unreadCount} unread
          </Badge>
        </div>

        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<CheckCheck className="w-4 h-4" />}
            isLoading={isMarkingAll}
            onClick={onMarkAllRead}
          >
            Mark All Read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-900">No notifications yet</div>
          <p className="text-xs text-slate-500">
            Rental requests, dual-confirmed exchanges, mentorship updates, and pilot notifications
            will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item._id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                item.isRead
                  ? 'bg-white border-slate-200'
                  : 'bg-indigo-50/50 border-indigo-200 shadow-2xs'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.isRead ? 'neutral' : 'primary'} size="sm">
                    {item.type.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-sm font-bold text-slate-900">{item.title}</span>
                  {!item.isRead && (
                    <span className="text-[10px] font-bold uppercase text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">{item.message}</p>
                <div className="text-[11px] text-slate-400">
                  {new Date(item.createdAt).toLocaleString('en-IN')}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link to={item.link || '/dashboard'}>
                  <Button size="sm" variant="secondary">
                    Open
                  </Button>
                </Link>
                {!item.isRead && (
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    onClick={() => onMarkRead(item._id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

