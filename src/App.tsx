import { useEffect, useMemo, useRef, useState } from 'react';
import Header, { type TabKey } from './components/Header';
import SearchBar from './components/SearchBar';
import Rail from './components/Rail';
import ListingCard from './components/ListingCard';
import DetailPage from './components/DetailPage';
import LoginModal from './components/LoginModal';
import FavoritesPage from './components/FavoritesPage';
import ResultsPage from './components/ResultsPage';
import AlertsPage from './components/AlertsPage';
import MyOffersPage from './components/MyOffersPage';
import ContractModal from './components/ContractModal';
import SiteFooter from './components/SiteFooter';
import SceneArt from './components/SceneArt';
import { ACTIVITIES, LISTINGS, type DemoUser, type Listing } from './data/listings';
import {
  EMPTY_FILTERS,
  matchesFilters,
  sortListings,
  type FilterState,
  type SavedAlert,
  type SortKey,
} from './data/searchFilters';
import {
  replyForOffer,
  replyMessage,
  settlePendingOffers,
  type Offer,
} from './data/offers';

const FAVOURITES_KEY = 'rentiva-favourites';
const THEME_KEY = 'rentiva-theme';
const USER_KEY = 'rentiva-user';
const ALERTS_KEY = 'rentiva-alerts';
const OFFERS_KEY = 'rentiva-offers';

const TILE_KIND: Record<string, 'shop' | 'garage'> = {
  'كافيه ومطعم': 'shop',
  'ملابس ومعرض': 'shop',
  'صالون وبوتيك': 'shop',
  'ورشة ومخزن': 'garage',
  'جراج عربية': 'garage',
};

function loadUser(): DemoUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoUser>;
    return parsed && typeof parsed.name === 'string' && parsed.name
      ? { name: parsed.name, identifier: typeof parsed.identifier === 'string' ? parsed.identifier : '' }
      : null;
  } catch {
    return null;
  }
}

function loadOffers(): Offer[] {
  try {
    const raw = localStorage.getItem(OFFERS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const offers = Array.isArray(parsed) ? (parsed as Offer[]) : [];
    return settlePendingOffers(offers, Date.now());
  } catch {
    return [];
  }
}

function loadAlerts(): SavedAlert[] {
  try {
    const raw = localStorage.getItem(ALERTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as SavedAlert[]) : [];
  } catch {
    return [];
  }
}

function loadFavourites(): string[] {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('all');
  const [activity, setActivity] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [favourites, setFavourites] = useState<string[]>(loadFavourites);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [user, setUser] = useState<DemoUser | null>(loadUser);
  const [loginOpen, setLoginOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [appToast, setAppToast] = useState('');
  const [resultsOpen, setResultsOpen] = useState(false);
  const [resultsMapOpen, setResultsMapOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [extraChips, setExtraChips] = useState<string[]>([]);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>('relevance');
  const [savedAlerts, setSavedAlerts] = useState<SavedAlert[]>(loadAlerts);
  const [offersOpen, setOffersOpen] = useState(false);
  const [savedOffers, setSavedOffers] = useState<Offer[]>(loadOffers);
  const [contractFor, setContractFor] = useState<{ listing: Listing; agreedRent?: number } | null>(null);
  const pendingLoginAction = useRef<(() => void) | null>(null);
  const [dark, setDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [dark]);

  useEffect(() => {
    if (!appToast) return;
    const t = window.setTimeout(() => setAppToast(''), 3500);
    return () => window.clearTimeout(t);
  }, [appToast]);

  useEffect(() => {
    try {
      localStorage.setItem(OFFERS_KEY, JSON.stringify(savedOffers));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [savedOffers]);

  // Simulated owner reply: schedule for the remaining time on every pending offer,
  // so it still fires after navigating away or reloading before the reply is due.
  useEffect(() => {
    const timers = savedOffers
      .filter((offer) => offer.status === 'pending')
      .map((offer) => {
        const created = Date.parse(offer.createdAt);
        const delay = Number.isFinite(created) ? Math.max(0, 4000 - (Date.now() - created)) : 4000;
        return window.setTimeout(() => {
          setSavedOffers((prev) =>
            prev.map((o) => (o.id === offer.id && o.status === 'pending' ? { ...o, ...replyForOffer(o) } : o)),
          );
          setAppToast(replyMessage(offer));
        }, delay);
      });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [savedOffers]);

  const handleLogin = (demoUser: DemoUser) => {
    setUser(demoUser);
    setLoginOpen(false);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setAppToast('أهلاً بيك في رينتيفا');
    const afterLogin = pendingLoginAction.current;
    pendingLoginAction.current = null;
    afterLogin?.();
  };

  const requireLogin = (afterLogin: () => void) => {
    pendingLoginAction.current = afterLogin;
    setLoginOpen(true);
  };

  const sendOffer = (listing: Listing, amount: number, message: string) => {
    const offer: Offer = {
      id: `${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      rent: listing.monthlyRent,
      amount,
      message,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setSavedOffers((prev) => [offer, ...prev]);
    setAppToast('اتبعت عرضك للمالك');
  };

  const acceptCounterOffer = (id: string) => {
    setSavedOffers((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'accepted' as const } : o)));
    setAppToast('اتقبل العرض المضاد');
  };

  const rejectCounterOffer = (id: string) => {
    setSavedOffers((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'rejected' as const } : o)));
    setAppToast('اترفض العرض المضاد');
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setAppToast('اتسجل خروجك');
  };

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVOURITES_KEY, JSON.stringify(next));
      } catch {
        /* التخزين المحلي غير متاح */
      }
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim();
    return LISTINGS.filter((l) => {
      if (tab !== 'all' && l.type !== tab) return false;
      if (activity && l.activity !== activity) return false;
      if (q && !`${l.area} ${l.city}`.includes(q)) return false;
      return true;
    });
  }, [tab, activity, query]);

  const shops = filtered.filter((l) => l.type === 'shop');
  const garages = filtered.filter((l) => l.type === 'garage');
  const empty = filtered.length === 0;

  const selected = selectedId ? LISTINGS.find((l) => l.id === selectedId) ?? null : null;
  const openListing = (listing: Listing) => setSelectedId(listing.id);

  const favouriteListings = LISTINGS.filter((l) => favourites.includes(l.id));

  const resultListings = useMemo(
    () => sortListings(LISTINGS.filter((l) => matchesFilters(l, { tab, query, chips: extraChips, filters: appliedFilters })), sort),
    [tab, query, extraChips, appliedFilters, sort],
  );

  const countFor = (draft: FilterState) =>
    LISTINGS.filter((l) => matchesFilters(l, { tab, query, chips: extraChips, filters: draft })).length;

  const openResults = () => {
    setResultsOpen(true);
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    window.scrollTo({ top: 0 });
  };

  const clearAllSearch = () => {
    setAppliedFilters(EMPTY_FILTERS);
    setExtraChips([]);
    setTab('all');
  };

  const handleChipClick = (key: string) => {
    if (key === 'shop' || key === 'garage') {
      setTab((prev) => (prev === key ? 'all' : key));
      return;
    }
    if (key === 'all') {
      setTab('all');
      return;
    }
    setExtraChips((prev) => (prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]));
  };

  const persistAlerts = (next: SavedAlert[]) => {
    setSavedAlerts(next);
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(next));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  };

  const saveCurrentAsAlert = () => {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    const alert: SavedAlert = {
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
      query,
      tab,
      chips: [...extraChips],
      filters: { ...appliedFilters },
      active: true,
    };
    persistAlerts([alert, ...savedAlerts]);
    setAppToast('اتحفظ البحث كتنبيه');
  };

  return (
    <div className="page">
      <Header
        tab={tab}
        onTabChange={(t) => {
          setTab(t);
          setFavoritesOpen(false);
          setOffersOpen(false);
        }}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        user={user}
        onProfileClick={() => (user ? setAppToast(`أهلاً بيك، ${user.name}`) : setLoginOpen(true))}
        onOpenFavorites={() => {
          setSelectedId(null);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(false);
          setFavoritesOpen(true);
        }}
        onOpenAlerts={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setOffersOpen(false);
          setAlertsOpen(true);
        }}
        onOpenOffers={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={handleLogout}
        onDemoAction={setAppToast}
        onLogoClick={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(false);
          window.scrollTo({ top: 0 });
        }}
      />

      {selected ? (
        <DetailPage
          listing={selected}
          favourite={favourites.includes(selected.id)}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onBack={() => setSelectedId(null)}
          onOpen={openListing}
          user={user}
          onRequireLogin={requireLogin}
          onSendOffer={sendOffer}
          onOpenContract={(listing) => setContractFor({ listing })}
        />
      ) : offersOpen ? (
        <MyOffersPage
          user={user}
          offers={savedOffers}
          onAcceptCounter={acceptCounterOffer}
          onRejectCounter={rejectCounterOffer}
          onOpenContract={(offer) => {
            const listing = LISTINGS.find((l) => l.id === offer.listingId);
            if (listing) setContractFor({ listing, agreedRent: offer.counterAmount ?? offer.amount });
          }}
          onLoginClick={() => setLoginOpen(true)}
          onExplore={() => {
            setOffersOpen(false);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : alertsOpen ? (
        <AlertsPage
          user={user}
          alerts={savedAlerts}
          onToggleAlert={(id) =>
            persistAlerts(savedAlerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a)))
          }
          onDeleteAlert={(id) => persistAlerts(savedAlerts.filter((a) => a.id !== id))}
          onLoginClick={() => setLoginOpen(true)}
          onSearch={() => {
            setAlertsOpen(false);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : resultsOpen ? (
        <ResultsPage
          query={query}
          onQueryChange={setQuery}
          tab={tab}
          chips={extraChips}
          onChipClick={handleChipClick}
          filters={appliedFilters}
          onApplyFilters={setAppliedFilters}
          onClearAll={clearAllSearch}
          countFor={countFor}
          sort={sort}
          onSortChange={setSort}
          mapOpen={resultsMapOpen}
          onMapOpenChange={setResultsMapOpen}
          listings={resultListings}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onOpen={openListing}
          onSaveAlert={saveCurrentAsAlert}
        />
      ) : favoritesOpen ? (
        <FavoritesPage
          user={user}
          favouriteListings={favouriteListings}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onOpen={openListing}
          onLoginClick={() => setLoginOpen(true)}
          onBackHome={() => setFavoritesOpen(false)}
        />
      ) : (
        <>

      <main className="page-body">
        <SearchBar query={query} onQueryChange={setQuery} onSubmitSearch={openResults} />

        <Rail title="ابدأ بنشاطك">
          {ACTIVITIES.map((a) => (
            <button
              key={a}
              type="button"
              className={`activity-tile ${activity === a ? 'is-active' : ''}`}
              onClick={() => setActivity((cur) => (cur === a ? null : a))}
              aria-pressed={activity === a}
            >
              <span className="activity-photo">
                <SceneArt kind={TILE_KIND[a]} seed={a} />
              </span>
              <span className="activity-label">
                {a}
                {activity === a && <span className="activity-dot" aria-hidden="true" />}
              </span>
            </button>
          ))}
        </Rail>

        {shops.length > 0 && (
          <Rail title="محلات قريبة منك في 6 أكتوبر">
            {shops.map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                favourite={favourites.includes(l.id)}
                onToggleFavourite={toggleFavourite}
                onOpen={openListing}
              />
            ))}
          </Rail>
        )}

        {garages.length > 0 && (
          <Rail title="جراجات في الشيخ زايد">
            {garages.map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                favourite={favourites.includes(l.id)}
                onToggleFavourite={toggleFavourite}
                onOpen={openListing}
              />
            ))}
          </Rail>
        )}

        {empty && <p className="empty-state">مفيش أماكن مطابقة دلوقتي</p>}
      </main>
      </>
      )}

      <SiteFooter onDemoAction={setAppToast} />

      <ContractModal
        listing={contractFor?.listing ?? null}
        agreedRent={contractFor?.agreedRent}
        onClose={() => setContractFor(null)}
      />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={handleLogin} />

      {appToast && (
        <div className="detail-toast app-toast" role="status">
          {appToast}
        </div>
      )}
    </div>
  );
}
