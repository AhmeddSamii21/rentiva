import type { DemoUser } from '../data/listings';
import { formatChatDate, formatChatTime } from '../data/social';
import type { AppNotification as Notif } from '../data/money';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Props {
  user: DemoUser | null;
  notifications: Notif[];
  onOpenNotification: (notification: Notif) => void;
  onMarkAllRead: () => void;
  onLoginClick: () => void;
}

function KindIcon({ kind }: { kind: Notif['kind'] }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 20,
    height: 20,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    'aria-hidden': true,
  } as const;
  switch (kind) {
    case 'offer':
      return <svg {...common}><path d="M4 4h16v11H4zM4 8h16M8 15h8" /></svg>;
    case 'chat':
      return <svg {...common}><path d="M4 5h16v11H9l-5 4V5Z" /></svg>;
    case 'viewing':
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></svg>;
    case 'payment':
    case 'payment-due':
      return <svg {...common}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>;
    case 'verification':
      return <svg {...common}><path d="M12 3l7 2.5V11c0 4.8-3 7.8-7 10-4-2.2-7-5.2-7-10V5.5L12 3ZM9 11.5l2.2 2.2L15.5 9" /></svg>;
    case 'report':
      return <svg {...common}><path d="M5 21V4m0 1h12l-2.5 3.5L17 12H5" /></svg>;
    default:
      return <svg {...common}><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" /></svg>;
  }
}

export default function NotificationsPage({ user, notifications, onOpenNotification, onMarkAllRead, onLoginClick }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'Notifications' : 'الإشعارات'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'Log in to see your notifications' : 'سجّل دخولك عشان تشوف إشعاراتك'}</h2>
            <p className="favorites-muted">{en ? 'Offer replies, messages and payment alerts will reach you here right away.' : 'ردود العروض والرسائل وتنبيهات الدفع هتوصلك هنا أول بأول.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="favorites-page">
      <div className="notifications-container">
        <div className="notifications-head">
          <h1 className="favorites-h1 notifications-h1">{en ? 'Notifications' : 'الإشعارات'}</h1>
          {unreadCount > 0 && (
            <button type="button" className="notifications-mark-all" onClick={onMarkAllRead}>
              {en ? 'Mark all as read' : 'تحديد الكل كمقروء'}
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'No notifications yet' : 'لسه ما عندكش إشعارات'}</h2>
            <p className="favorites-muted">{en ? 'When an offer reply, message or payment alert reaches you, it will appear here.' : 'لما يوصلك رد عرض أو رسالة أو تنبيه دفع هتلاقيه هنا.'}</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                className={`notification-row ${notification.read ? '' : 'is-unread'}`}
                onClick={() => onOpenNotification(notification)}
              >
                <span className="notification-icon">
                  <KindIcon kind={notification.kind} />
                </span>
                <span className="notification-main">
                  <span className="notification-title">{notification.title}</span>
                  <span className="notification-body">{notification.body}</span>
                  <span className="notification-time">
                    {formatChatDate(notification.ts)} · {formatChatTime(notification.ts, lang)}
                  </span>
                </span>
                {!notification.read && <span className="notification-dot" aria-label={en ? 'Unread' : 'غير مقروء'} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
