import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from 'date-fns';
import { Heart, Repeat2, UserPlus, MessageCircle, AtSign, Bell } from 'lucide-react';
import api, { Notification } from '../api';
import Avatar from '../components/Avatar';

const ICONS: Record<string, React.ElementType> = {
  like: Heart,
  repost: Repeat2,
  follow: UserPlus,
  reply: MessageCircle,
  mention: AtSign,
};

const ICON_COLORS: Record<string, string> = {
  like: 'text-red-500 bg-red-50',
  repost: 'text-green-600 bg-green-50',
  follow: 'text-eu-blue bg-blue-50',
  reply: 'text-purple-500 bg-purple-50',
  mention: 'text-orange-500 bg-orange-50',
};

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications').then(res => {
      setNotifications(res.data.notifications);
      setUnread(res.data.unread_count);
    }).finally(() => setLoading(false));
  }, []);

  async function markAllRead() {
    await api.post('/notifications/read');
    setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    setUnread(0);
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10 px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('notifications.title')}</h1>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-sm text-eu-blue font-medium hover:underline">
            {t('notifications.markRead')}
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-2 border-eu-blue border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && notifications.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Bell size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No notifications yet</p>
          <p className="text-sm mt-1">When people interact with you, you'll see it here</p>
        </div>
      )}

      {notifications.map(notif => {
        const Icon = ICONS[notif.type] || Bell;
        const colorClass = ICON_COLORS[notif.type] || 'text-gray-500 bg-gray-50';
        const action = t(`notifications.types.${notif.type}` as any, notif.type);

        return (
          <div
            key={notif.id}
            className={`flex items-start gap-4 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${!notif.is_read ? 'bg-blue-50/40' : ''}`}
          >
            <div className="relative flex-shrink-0">
              <Avatar color={notif.actor_avatar_color} username={notif.actor_username} size="sm" />
              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${colorClass}`}>
                <Icon size={11} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">
                <Link to={`/profile/${notif.actor_username}`} className="font-semibold hover:underline">
                  {notif.actor_display_name}
                </Link>{' '}
                <span>{action}</span>
              </p>

              {notif.post_content && (
                <p className="text-sm text-gray-500 mt-0.5 truncate">
                  {notif.post_content}
                </p>
              )}

              <p className="text-xs text-gray-400 mt-1">
                {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
              </p>
            </div>

            {!notif.is_read && (
              <div className="w-2 h-2 bg-eu-blue rounded-full mt-2 flex-shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}
