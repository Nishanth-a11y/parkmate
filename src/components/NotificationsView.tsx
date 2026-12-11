import React from 'react';
import { Bell, CheckCheck, CheckCircle2, CreditCard, Info, XCircle } from 'lucide-react';
import { AppNotification } from '../types/parking';
import { formatDateTime } from '../utils/storage';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkAllRead,
  onMarkOneRead,
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'booking':
        return <CheckCircle2 className="w-5 h-5 text-mint-600" />;
      case 'payment':
        return <CreditCard className="w-5 h-5 text-navy-700" />;
      case 'cancellation':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-sky-600" />;
    }
  };

  return (
    <div className="pb-24">
      <div className="bg-navy-800 text-white px-5 pt-6 pb-6 rounded-b-3xl shadow flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold">Notifications</h1>
          <p className="text-xs text-navy-100 mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread update${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-mint-500 text-navy-900 text-xs font-extrabold shadow"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      <div className="px-4 mt-5 space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center shadow-sm border border-slate-100">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="font-bold text-navy-800 text-sm">No Notifications</h2>
            <p className="text-xs text-slate-500 mt-1">
              Booking confirmations, visitor payments, and parking alerts will appear here.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onMarkOneRead(n.id)}
              className={`w-full text-left rounded-2xl p-4 border transition flex items-start gap-3 ${
                n.read
                  ? 'bg-white border-slate-100'
                  : 'bg-mint-50/60 border-mint-300 shadow-sm'
              }`}
            >
              <div className="mt-0.5 shrink-0">{getIcon(n.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-navy-800 truncate">{n.title}</h3>
                  {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-mint-500 shrink-0" />}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                <p className="text-[11px] text-slate-400 mt-2">{formatDateTime(n.createdAt)}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
