import { useEffect, useMemo, useState } from 'react';
import Header, { type TabKey } from './components/Header';
import SearchBar from './components/SearchBar';
import Rail from './components/Rail';
import ListingCard from './components/ListingCard';
import DetailPage from './components/DetailPage';
import LoginModal from './components/LoginModal';
import FavoritesPage from './components/FavoritesPage';
import SiteFooter from './components/SiteFooter';
import SceneArt from './components/SceneArt';
import { ACTIVITIES, LISTINGS, type DemoUser, type Listing } from './data/listings';

const FAVOURITES_KEY = 'rentiva-favourites';
const THEME_KEY = 'rentiva-theme';
const USER_KEY = 'rentiva-user';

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

  const handleLogin = (demoUser: DemoUser) => {
    setUser(demoUser);
    setLoginOpen(false);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setAppToast('أهلاً بيك في رينتيفا');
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

  return (
    <div className="page">
      <Header
        tab={tab}
        onTabChange={(t) => {
          setTab(t);
          setFavoritesOpen(false);
        }}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        user={user}
        onProfileClick={() => (user ? setAppToast(`أهلاً بيك، ${user.name}`) : setLoginOpen(true))}
        onOpenFavorites={() => {
          setSelectedId(null);
          setFavoritesOpen(true);
        }}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={handleLogout}
        onDemoAction={setAppToast}
        onLogoClick={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          window.scrollTo({ top: 0 });
        }}
      />

      {!selected && favoritesOpen ? (
        <FavoritesPage
          user={user}
          favouriteListings={favouriteListings}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onOpen={openListing}
          onLoginClick={() => setLoginOpen(true)}
          onBackHome={() => setFavoritesOpen(false)}
        />
      ) : selected ? (
        <DetailPage
          listing={selected}
          favourite={favourites.includes(selected.id)}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onBack={() => setSelectedId(null)}
          onOpen={openListing}
        />
      ) : (
        <>

      <main className="page-body">
        <SearchBar query={query} onQueryChange={setQuery} />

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

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={handleLogin} />

      {appToast && (
        <div className="detail-toast app-toast" role="status">
          {appToast}
        </div>
      )}
    </div>
  );
}
