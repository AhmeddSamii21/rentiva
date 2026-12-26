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
import HostLanding from './components/HostLanding';
import AddListingPage, { type NewListingInput } from './components/AddListingPage';
import OwnerDashboard from './components/OwnerDashboard';
import MobileNav, { type MobileNavKey } from './components/MobileNav';
import InfoModal, { type InfoTopic } from './components/InfoModal';
import SiteFooter from './components/SiteFooter';
import SceneArt from './components/SceneArt';
import { ACTIVITIES, LISTINGS, type DemoUser, type Listing, type MyListing } from './data/listings';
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
const MY_LISTINGS_KEY = 'rentiva-my-listings';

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

function loadMyListings(): MyListing[] {
  try {
    const raw = localStorage.getItem(MY_LISTINGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as MyListing[]) : [];
  } catch {
    return [];
  }
}

const INFO_TOPICS: Record<string, InfoTopic> = {
  'مركز المساعدة': {
    title: 'مركز المساعدة',
    lines: [
      'لأي استفسار عن الحجز أو المعاينة أو العروض، راسلنا من داخل التطبيق وهنرد عليك في أقرب وقت.',
      'تقدر تتابع حالة طلبات المعاينة والعروض من «عروضي» و«تنبيهاتي» في القائمة.',
      'كل البيانات المعروضة حالياً تجريبية ولأغراض العرض فقط.',
    ],
  },
  'الإلغاء والاسترداد': {
    title: 'الإلغاء والاسترداد',
    lines: [
      'إلغاء طلب معاينة قبل موعده لا يترتب عليه أي رسوم في النسخة التجريبية.',
      'في حالة التعاقد، يُسترد مبلغ التأمين بعد خصم أي مستحقات موضحة في العقد النموذجي.',
      'هذه المعلومات استرشادية وتجريبية وليست سياسة ملزمة.',
    ],
  },
  'الإبلاغ عن مشكلة': {
    title: 'الإبلاغ عن مشكلة',
    lines: [
      'لو لاحظت أي مشكلة في إعلان أو تعامل، بلّغنا من هنا وهنراجع البلاغ خلال يومي عمل.',
      'التواصل التجريبي الحالي لا يرسل بيانات حقيقية لأي جهة خارجية.',
    ],
  },
  'من نحن': {
    title: 'من نحن',
    lines: [
      'رينتيفا منصة مصرية لتأجير المحلات والجراجات بين الملاك والمستأجرين بكل بساطة وشفافية.',
      'هدفنا نخلي إيجاد مكان مناسب لنشاطك أسرع، وتأجير مكانك أسهل.',
    ],
  },
  'الوظائف': {
    title: 'الوظائف',
    lines: ['فريقنا بيكبر في القاهرة والإسكندرية. هتلاقي فرص الانضمام معلنة هنا أول ما تتاح.'],
  },
  'الأخبار': {
    title: 'الأخبار',
    lines: ['آخر أخبار رينتيفا وتحديثات المنصة هتظهر هنا أول بأول. هذه النسخة تجريبية للعرض فقط.'],
  },
  'الخصوصية': {
    title: 'الخصوصية',
    lines: [
      'بياناتك في هذه النسخة التجريبية تُحفظ على جهازك فقط ولا تُرسل لأي خادم.',
      'رقم الموبايل لا يظهر للمالك أبداً، والتفاوض كله داخل رينتيفا.',
    ],
  },
  'الشروط': {
    title: 'الشروط',
    lines: [
      'استخدامك للنسخة التجريبية يعني موافقتك على أن كل المحتوى عرض توضيحي وغير ملزم قانونياً.',
      'العقود النماذج استرشادية وليست عقوداً قانونية.',
    ],
  },
};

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
  const [hostOpen, setHostOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [myListings, setMyListings] = useState<MyListing[]>(loadMyListings);
  const pendingLoginAction = useRef<(() => void) | null>(null);
  const [booting, setBooting] = useState(true);
  const [infoTopic, setInfoTopic] = useState<InfoTopic | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 400);
    return () => window.clearTimeout(t);
  }, []);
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

  useEffect(() => {
    try {
      localStorage.setItem(MY_LISTINGS_KEY, JSON.stringify(myListings));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [myListings]);

  const allListings = useMemo<Listing[]>(
    () => [...LISTINGS, ...myListings.filter((l) => l.status === 'published')],
    [myListings],
  );

  const closeAllViews = () => {
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    setResultsOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
  };

  const openHost = () => {
    closeAllViews();
    setSelectedId(null);
    setHostOpen(true);
    window.scrollTo({ top: 0 });
  };

  const goAddListing = () => {
    closeAllViews();
    setSelectedId(null);
    setAddOpen(true);
    window.scrollTo({ top: 0 });
  };

  const openAddListing = () => {
    if (user) {
      goAddListing();
    } else {
      requireLogin(goAddListing);
    }
  };

  const openDashboard = () => {
    closeAllViews();
    setSelectedId(null);
    setDashboardOpen(true);
    window.scrollTo({ top: 0 });
  };

  const addListing = (input: NewListingInput) => {
    const seed = input.sizeM2 * 7 + input.monthlyRent;
    const listing: MyListing = {
      id: `mine-${Date.now()}`,
      type: input.type,
      activity: input.type === 'shop' ? 'ملابس ومعرض' : 'جراج عربية',
      title: input.title,
      area: input.areaText,
      city: input.city,
      sizeM2: input.sizeM2,
      features: input.specs.length > 0 ? input.specs : input.type === 'shop' ? ['تشطيب كامل'] : ['باب صاج'],
      monthlyRent: input.monthlyRent,
      depositMonths: input.depositMonths,
      commission: input.commission,
      score: 8.0,
      badge: 'جديد',
      verifiedAt: null,
      coords: { x: 15 + (seed % 70), y: 15 + ((seed >> 3) % 70) },
      status: 'published',
    };
    setMyListings((prev) => [...prev, listing]);
    setAddOpen(false);
    setHostOpen(false);
    setAppToast('اتنشر إعلانك');
    window.scrollTo({ top: 0 });
  };

  const toggleMyListing = (id: string) => {
    setMyListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: l.status === 'published' ? 'paused' : 'published' } : l)),
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim();
    return allListings.filter((l) => {
      if (tab !== 'all' && l.type !== tab) return false;
      if (activity && l.activity !== activity) return false;
      if (q && !`${l.area} ${l.city}`.includes(q)) return false;
      return true;
    });
  }, [allListings, tab, activity, query]);

  const shops = filtered.filter((l) => l.type === 'shop');
  const garages = filtered.filter((l) => l.type === 'garage');
  const empty = filtered.length === 0;

  const selected = selectedId ? allListings.find((l) => l.id === selectedId) ?? null : null;
  const openListing = (listing: Listing) => setSelectedId(listing.id);

  const favouriteListings = allListings.filter((l) => favourites.includes(l.id));

  const resultListings = useMemo(
    () => sortListings(allListings.filter((l) => matchesFilters(l, { tab, query, chips: extraChips, filters: appliedFilters })), sort),
    [allListings, tab, query, extraChips, appliedFilters, sort],
  );

  const countFor = (draft: FilterState) =>
    allListings.filter((l) => matchesFilters(l, { tab, query, chips: extraChips, filters: draft })).length;

  const openResults = () => {
    setResultsOpen(true);
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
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

  const goHome = () => {
    setSelectedId(null);
    setFavoritesOpen(false);
    setResultsOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    window.scrollTo({ top: 0 });
  };

  const openFavoritesView = () => {
    setSelectedId(null);
    setResultsOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    setFavoritesOpen(true);
    window.scrollTo({ top: 0 });
  };

  const openAlertsView = () => {
    setSelectedId(null);
    setFavoritesOpen(false);
    setResultsOpen(false);
    setOffersOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    setAlertsOpen(true);
    window.scrollTo({ top: 0 });
  };

  const openOffersView = () => {
    setSelectedId(null);
    setFavoritesOpen(false);
    setResultsOpen(false);
    setAlertsOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    setOffersOpen(true);
    window.scrollTo({ top: 0 });
  };

  const openInfoLink = (label: string) => {
    setInfoTopic(INFO_TOPICS[label] ?? { title: label, lines: ['صفحة تجريبية للعرض داخل رينتيفا.'] });
  };

  const mobileNavActive: MobileNavKey = favoritesOpen
    ? 'favorites'
    : alertsOpen
      ? 'alerts'
      : offersOpen
        ? 'offers'
        : 'explore';

  return (
    <div className="page">
      <Header
        tab={tab}
        onTabChange={(t) => {
          setTab(t);
          setFavoritesOpen(false);
          setOffersOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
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
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          setFavoritesOpen(true);
        }}
        onOpenHost={openHost}
        onOpenDashboard={openDashboard}
        onOpenHelp={() => setInfoTopic(INFO_TOPICS['مركز المساعدة'])}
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
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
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
          allListings={allListings}
        />
      ) : offersOpen ? (
        <MyOffersPage
          user={user}
          offers={savedOffers}
          onAcceptCounter={acceptCounterOffer}
          onRejectCounter={rejectCounterOffer}
          onOpenContract={(offer) => {
            const listing = allListings.find((l) => l.id === offer.listingId);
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
      ) : dashboardOpen ? (
        <OwnerDashboard
          user={user}
          myListings={myListings}
          rentalListing={myListings.find((l) => l.status === 'published') ?? LISTINGS[0]}
          onToggleMyListing={toggleMyListing}
          onAddListing={openAddListing}
          onLoginClick={() => setLoginOpen(true)}
        />
      ) : hostOpen ? (
        <HostLanding onStart={openAddListing} />
      ) : addOpen ? (
        <AddListingPage
          onSubmitListing={addListing}
          onCancel={() => {
            setAddOpen(false);
            window.scrollTo({ top: 0 });
          }}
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
      ) : booting ? (
        <div className="skeleton-wrap" aria-hidden="true">
          {[0, 1].map((rail) => (
            <div key={rail} className="skeleton-rail">
              <div className="skeleton-heading" />
              <div className="skeleton-row">
                {[0, 1, 2, 3].map((card) => (
                  <div key={card} className="skeleton-card">
                    <div className="skeleton-photo" />
                    <div className="skeleton-line skeleton-line-title" />
                    <div className="skeleton-line skeleton-line-sub" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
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

      <SiteFooter
        onDemoAction={setAppToast}
        onOpenDashboard={openDashboard}
        onOpenHost={openHost}
        onOpenInfoLink={openInfoLink}
      />

      {!selected && (
        <MobileNav
          active={mobileNavActive}
          onExplore={goHome}
          onFavorites={openFavoritesView}
          onAlerts={openAlertsView}
          onOffers={openOffersView}
          onAccount={() => (user ? setAppToast(`أهلاً بيك، ${user.name}`) : setLoginOpen(true))}
        />
      )}

      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />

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
