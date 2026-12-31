import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { MENU_STORE_PHOTO } from '../data/defaultPhotos';
import type { DemoUser } from '../data/listings';
import { useLang, type Lang } from '../data/i18n';

export type TabKey = 'all' | 'shop' | 'garage';

const TABS: { key: TabKey; label: string; icon: ReactNode }[] = [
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
  user: DemoUser | null;
  onProfileClick: () => void;
  onOpenFavorites: () => void;
  onOpenAlerts: () => void;
  onOpenOffers: () => void;
  onOpenHost: () => void;
  onOpenDashboard: () => void;
  onOpenHelp: () => void;
  onOpenMessages: () => void;
  onOpenVerification: () => void;
  verified: boolean;
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenPayments: () => void;
  onOpenPlans: () => void;
  onOpenAdmin: () => void;
  /** Admin menu entry is only shown with ?demo-admin=1 (demo hiding, not real security). */
  showAdmin?: boolean;
  onOpenCompare: () => void;
  onOpenInvoices: () => void;
  onOpenProfile: () => void;
  lang: Lang;
  onSetLang: (lang: Lang) => void;
  canInstall: boolean;
  onInstallApp: () => void;
  onOpenLanding: () => void;
  onLoginClick: () => void;
  onLogout: () => void;
  onDemoAction: (message: string) => void;
  onLogoClick: () => void;
}

export default function Header({
  tab,
  onTabChange,
  dark,
  onToggleDark,
  user,
  onProfileClick,
  onOpenFavorites,
  onOpenAlerts,
  onOpenOffers,
  onOpenHost,
  onOpenDashboard,
  onOpenHelp,
  onOpenMessages,
  onOpenVerification,
  verified,
  notificationCount,
  onOpenNotifications,
  onOpenPayments,
  onOpenPlans,
  onOpenAdmin,
  showAdmin = false,
  onOpenCompare,
  onOpenInvoices,
  onOpenProfile,
  lang,
  onSetLang,
  canInstall,
  onInstallApp,
  onOpenLanding,
  onLoginClick,
  onLogout,
  onDemoAction,
  onLogoClick,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuAnchorRef = useRef<HTMLDivElement>(null);
  const profileAnchorRef = useRef<HTMLDivElement>(null);
  const tabsNavRef = useRef<HTMLElement>(null);
  const tabButtonRefs = useRef<Partial<Record<TabKey, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const nav = tabsNavRef.current;
      const activeButton = tabButtonRefs.current[tab];
      if (!nav || !activeButton) return;
      setIndicator({ left: activeButton.offsetLeft, width: activeButton.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    const nav = tabsNavRef.current;
    const observer =
      nav && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (nav && observer) observer.observe(nav);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [tab, lang]);
  const { t } = useLang();
  const tabLabel = (key: TabKey) => (key === 'all' ? t('tabAll') : key === 'shop' ? t('tabShops') : t('tabGarages'));

  useEffect(() => {
    if (!menuOpen && !profileMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuOpen && menuAnchorRef.current && !menuAnchorRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (profileMenuOpen && profileAnchorRef.current && !profileAnchorRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, profileMenuOpen]);

  const close = () => setMenuOpen(false);
  const closeProfileMenu = () => setProfileMenuOpen(false);
  const profileAct = (action: () => void) => () => {
    closeProfileMenu();
    action();
  };
  const act = (message: string) => () => {
    close();
    onDemoAction(message);
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <button type="button" className="logo" onClick={onLogoClick} aria-label={lang === 'en' ? 'Rentiva — home page' : 'رينتيفا — الصفحة الرئيسية'}>
          Rentiva
        </button>

        <nav className="header-tabs" aria-label={lang === 'en' ? 'Place categories' : 'تصنيفات الأماكن'} ref={tabsNavRef}>
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              ref={(el) => {
                tabButtonRefs.current[t.key] = el;
              }}
              className={`header-tab ${tab === t.key ? 'is-active' : ''}`}
              onClick={() => onTabChange(t.key)}
              aria-pressed={tab === t.key}
            >
              {t.icon}
              <span>{tabLabel(t.key)}</span>
            </button>
          ))}
          <span
            className="header-tab-indicator"
            aria-hidden="true"
            style={
              indicator
                ? { left: indicator.left, width: indicator.width, opacity: 1 }
                : undefined
            }
          />
        </nav>

        <div className="header-actions">
          <button type="button" className="list-place-btn" onClick={onOpenHost}>
            {t('listYourPlace')}
          </button>
          <button
            type="button"
            className="icon-btn bell-btn"
            onClick={onOpenNotifications}
            aria-label={t('notifications')}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" />
            </svg>
            {notificationCount > 0 && <span className="bell-badge">{notificationCount}</span>}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleDark}
            aria-label={dark ? t('darkOff') : t('darkOn')}
            title={dark ? t('darkOff') : t('darkOn')}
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
          <div className="profile-anchor" ref={profileAnchorRef}>
            <button
              type="button"
              className={`icon-btn profile-btn ${user ? 'is-logged' : ''}`}
              onClick={() => (user ? setProfileMenuOpen((open) => !open) : onProfileClick())}
              aria-label={t('profile')}
              aria-expanded={user ? profileMenuOpen : undefined}
              aria-haspopup={user ? 'menu' : undefined}
            >
              {user ? (
                <span className="profile-initial">
                  {user.name.charAt(0)}
                  {verified && (
                    <span className="verified-badge" aria-label={lang === 'en' ? 'Verified account' : 'حساب موثّق'}>
                      <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                        <path d="M4 12.5l5 5L20 6.5" />
                      </svg>
                    </span>
                  )}
                </span>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.6" />
                  <path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
                </svg>
              )}
            </button>

            {user && profileMenuOpen && (
              <div className="account-menu profile-menu" role="menu">
                <div className="profile-menu-identity">
                  <span className="profile-menu-avatar" aria-hidden="true">{user.name.charAt(0)}</span>
                  <span className="profile-menu-name-wrap">
                    <strong className="profile-menu-name">{user.name}</strong>
                    {verified && <span className="profile-menu-verified">{t('verified')}</span>}
                  </span>
                </div>

                <p className="menu-group">{lang === 'en' ? 'For owners' : 'للمالك'}</p>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenDashboard)}>
                  <span>{t('ownerDashboard')}</span>
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenPlans)}>
                  <span>{t('ownerPlans')}</span>
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenPayments)}>
                  <span>{t('payments')}</span>
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenInvoices)}>
                  <span>{t('myInvoices')}</span>
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(() => onDemoAction(lang === 'en' ? 'Landlord invite link copied' : 'اتنسخ رابط دعوة مالك مكان'))}>
                  <span>{t('inviteOwner')}</span>
                </button>
                {showAdmin && (
                  <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenAdmin)}>
                    <span>{t('adminPanel')}</span>
                    <span className="menu-demo-chip">{lang === 'en' ? 'Demo' : 'تجريبي'}</span>
                  </button>
                )}

                <p className="menu-group">{lang === 'en' ? 'Account' : 'الحساب'}</p>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenProfile)}>
                  <span>{t('myProfile')}</span>
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenVerification)}>
                  <span>{t('verifyAccount')}</span>
                  {verified && <span className="menu-verified-chip">{t('verified')}</span>}
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenNotifications)}>
                  <span>{t('notifications')}</span>
                  {notificationCount > 0 && <span className="menu-verified-chip">{notificationCount}</span>}
                </button>
                <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onOpenLanding)}>
                  <span>{t('aboutRentiva')}</span>
                </button>
                {canInstall && (
                  <button type="button" className="menu-row" role="menuitem" onClick={profileAct(onInstallApp)}>
                    <span>{t('installApp')}</span>
                  </button>
                )}
                <div className="menu-divider" aria-hidden="true" />
                <button type="button" className="menu-row profile-menu-logout" role="menuitem" onClick={profileAct(onLogout)}>
                  <span>{t('logout')}</span>
                </button>
              </div>
            )}
          </div>

          <div className="menu-anchor" ref={menuAnchorRef}>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label={t('menu')}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            {menuOpen && (
              <div className="account-menu" role="menu">
                <button
                  type="button"
                  className="menu-row"
                  role="menuitemradio"
                  aria-checked={lang === 'ar'}
                  onClick={() => onSetLang('ar')}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3c2.7 2.5 4 5.6 4 9s-1.3 6.5-4 9c-2.7-2.5-4-5.6-4-9s1.3-6.5 4-9Z" />
                  </svg>
                  <span>{lang === 'en' ? 'Arabic (Egypt)' : 'العربية (مصر)'}</span>
                  {lang === 'ar' && <span className="menu-lang-check" aria-hidden="true">✓</span>}
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitemradio"
                  aria-checked={lang === 'en'}
                  onClick={() => onSetLang('en')}
                >
                  <span className="menu-lang-globe-spacer" aria-hidden="true" />
                  <span>English</span>
                  {lang === 'en' && <span className="menu-lang-check" aria-hidden="true">✓</span>}
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenHelp();
                  }}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M9.5 9.3c.3-1.4 1.3-2.3 2.6-2.3 1.4 0 2.5 1 2.5 2.3 0 1.7-2.4 2-2.4 3.5M12 17.2h.01" />
                  </svg>
                  <span>{t('helpCenter')}</span>
                </button>

                <div className="menu-divider" aria-hidden="true" />

                <button
                  type="button"
                  className="menu-row menu-row-tall menu-row-bold"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenHost();
                  }}
                >
                  <span className="menu-row-text">
                    <span className="menu-row-title">{t('listYourPlace')}</span>
                    <small>{lang === 'en' ? 'Easy to start and earn from your place' : 'سهل تبدأ وتكسب من مكانك'}</small>
                  </span>
                  <span className="menu-store-art" aria-hidden="true">
                    <img src={MENU_STORE_PHOTO} alt="" loading="lazy" />
                  </span>
                </button>

                <p className="menu-group">{lang === 'en' ? 'Renting' : 'للمستأجر'}</p>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenFavorites();
                  }}
                >
                  <span>{t('favorites')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenAlerts();
                  }}
                >
                  <span>{t('myAlerts')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenOffers();
                  }}
                >
                  <span>{t('myOffers')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenMessages();
                  }}
                >
                  <span>{t('myMessages')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenCompare();
                  }}
                >
                  <span>{t('compare')}</span>
                </button>

                <p className="menu-group">{lang === 'en' ? 'For owners' : 'للمالك'}</p>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenDashboard();
                  }}
                >
                  <span>{t('ownerDashboard')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenPlans();
                  }}
                >
                  <span>{t('ownerPlans')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenPayments();
                  }}
                >
                  <span>{t('payments')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenInvoices();
                  }}
                >
                  <span>{t('myInvoices')}</span>
                </button>

                <button type="button" className="menu-row" role="menuitem" onClick={act(lang === 'en' ? 'Landlord invite link copied' : 'اتنسخ رابط دعوة مالك مكان')}>
                  <span>{t('inviteOwner')}</span>
                </button>

                {showAdmin && (
                  <button
                    type="button"
                    className="menu-row"
                    role="menuitem"
                    onClick={() => {
                      close();
                      onOpenAdmin();
                    }}
                  >
                    <span>{t('adminPanel')}</span>
                    <span className="menu-demo-chip">{lang === 'en' ? 'Demo' : 'تجريبي'}</span>
                  </button>
                )}

                <p className="menu-group">{lang === 'en' ? 'Account' : 'الحساب'}</p>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenProfile();
                  }}
                >
                  <span>{t('myProfile')}</span>
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenVerification();
                  }}
                >
                  <span>{t('verifyAccount')}</span>
                  {verified && <span className="menu-verified-chip">{t('verified')}</span>}
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenNotifications();
                  }}
                >
                  <span>{t('notifications')}</span>
                  {notificationCount > 0 && <span className="menu-verified-chip">{notificationCount}</span>}
                </button>

                <button
                  type="button"
                  className="menu-row"
                  role="menuitem"
                  onClick={() => {
                    close();
                    onOpenLanding();
                  }}
                >
                  <span>{t('aboutRentiva')}</span>
                </button>

                {canInstall && (
                  <button
                    type="button"
                    className="menu-row"
                    role="menuitem"
                    onClick={() => {
                      close();
                      onInstallApp();
                    }}
                  >
                    <span>{t('installApp')}</span>
                  </button>
                )}

                <div className="menu-divider" aria-hidden="true" />

                {user ? (
                  <button
                    type="button"
                    className="menu-row menu-row-user"
                    role="menuitem"
                    onClick={() => {
                      close();
                      onLogout();
                    }}
                  >
                    <span className="menu-user-avatar" aria-hidden="true">
                      {user.name.charAt(0)}
                    </span>
                    <span className="menu-row-text">
                      <span className="menu-row-title">{user.name}</span>
                      <small>{t('logout')}</small>
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="menu-row"
                    role="menuitem"
                    onClick={() => {
                      close();
                      onLoginClick();
                    }}
                  >
                    <span>{t('login')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
