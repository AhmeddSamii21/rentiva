import { useLang } from '../data/i18n';

export type MobileNavKey = 'explore' | 'favorites' | 'messages' | 'alerts' | 'offers' | 'account';

interface Props {
  active: MobileNavKey;
  onExplore: () => void;
  onFavorites: () => void;
  onMessages: () => void;
  onAlerts: () => void;
  onOffers: () => void;
  onAccount: () => void;
}

export default function MobileNav({ active, onExplore, onFavorites, onMessages, onAlerts, onOffers, onAccount }: Props) {
  const { t, lang } = useLang();
  const items: { key: MobileNavKey; label: string; onClick: () => void; icon: React.ReactNode }[] = [
    {
      key: 'explore',
      label: t('navExplore'),
      onClick: onExplore,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.8-3.8" />
        </svg>
      ),
    },
    {
      key: 'favorites',
      label: t('favorites'),
      onClick: onFavorites,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 20.7C6.4 16.9 3 13.6 3 9.8 3 6.9 5.2 4.8 8 4.8c1.7 0 3.2.9 4 2.2.8-1.3 2.3-2.2 4-2.2 2.8 0 5 2.1 5 5 0 3.8-3.4 7.1-9 10.9Z" />
        </svg>
      ),
    },
    {
      key: 'messages',
      label: t('myMessages'),
      onClick: onMessages,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4V5Z" />
        </svg>
      ),
    },
    {
      key: 'alerts',
      label: t('myAlerts'),
      onClick: onAlerts,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" />
        </svg>
      ),
    },
    {
      key: 'offers',
      label: t('myOffers'),
      onClick: onOffers,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 4h16v11H4zM4 8h16M8 15h8M12 15v6" />
        </svg>
      ),
    },
    {
      key: 'account',
      label: t('navAccount'),
      onClick: onAccount,
      icon: (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="mobile-nav" aria-label={lang === 'en' ? 'Bottom navigation' : 'التنقل السفلي'}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`mobile-nav-item ${active === item.key ? 'is-active' : ''}`}
          onClick={item.onClick}
          aria-current={active === item.key ? 'page' : undefined}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
