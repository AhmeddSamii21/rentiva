export type TabKey = 'all' | 'shop' | 'garage';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  {
    key: 'all',
    label: 'الكل',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </svg>
    ),
  },
  {
    key: 'shop',
    label: 'محلات',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M4 7l1.2-3h13.6L20 7M4 7v13h16V7M4 7h16M9 20v-6h6v6" />
        <path d="M4 7c0 2 1.3 3 2.7 3S9.3 9 9.3 7M9.3 7c0 2 1.4 3 2.7 3s2.7-1 2.7-3M14.7 7c0 2 1.4 3 2.6 3S20 9 20 7" />
      </svg>
    ),
  },
  {
    key: 'garage',
    label: 'جراجات',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M4 20V9l8-5 8 5v11M7 20v-7h10v7M7 16h10M7 13.5h10" />
      </svg>
    ),
  },
];

interface Props {
  tab: TabKey;
  onTabChange: (tab: TabKey) => void;
  dark: boolean;
  onToggleDark: () => void;
}

export default function Header({ tab, onTabChange, dark, onToggleDark }: Props) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="logo">Rentiva</div>

        <nav className="header-tabs" aria-label="تصنيفات الأماكن">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`header-tab ${tab === t.key ? 'is-active' : ''}`}
              onClick={() => onTabChange(t.key)}
              aria-pressed={tab === t.key}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="list-place-btn">اعرض مكانك</button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleDark}
            aria-label={dark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الليلي'}
            title={dark ? 'الوضع الفاتح' : 'الوضع الليلي'}
          >
            {dark ? (
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M20 13.2A8.2 8.2 0 0 1 10.8 4 8.5 8.5 0 1 0 20 13.2Z" />
              </svg>
            )}
          </button>
          <button type="button" className="icon-btn" aria-label="الحساب الشخصي">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="3.6" />
              <path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
            </svg>
          </button>
          <button type="button" className="icon-btn menu-btn" aria-label="القائمة">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
