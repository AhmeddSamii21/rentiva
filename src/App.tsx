import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Header, { type TabKey } from './components/Header';
import SearchBar from './components/SearchBar';
import Rail from './components/Rail';
import ListingCard from './components/ListingCard';
import DetailPage from './components/DetailPage';
import LoginModal from './components/LoginModal';
import type { NewListingInput } from './components/AddListingPage';
import ContractModal from './components/ContractModal';
import MobileNav, { type MobileNavKey } from './components/MobileNav';
import InfoModal, { type InfoTopic } from './components/InfoModal';
import type { VerificationInput } from './components/VerificationPage';
import { maskPhoneNumbers, simulatedReply, type ChatThread, type Verification } from './data/social';
import type { PendingListing } from './components/AdminPage';
import PaymentModal, { type PaymentIntent } from './components/PaymentModal';
import ComparePage, { CompareBar } from './components/ComparePage';
import type { PolicyKey } from './components/PoliciesPage';
import { DICT, LANG_KEY, LangContext, loadLang, type Lang } from './data/i18n';
import { COMPARE_EVENT, loadCompareIds, saveCompareIds } from './data/compare';
import {
  FEATURED_DAYS,
  FEATURED_PRICE,
  commissionFor,
  type AppNotification,
  type NotificationKind,
  type NotificationTarget,
  type PaymentMethod,
  type PaymentRecord,
  type PlanKey,
} from './data/money';
import { hashFor, hasDemoAdminFlag, parseHash } from './data/route';
import EmptyState from './components/EmptyState';
import { scrollToTopSmooth } from './data/scrollTop';
import SiteFooter from './components/SiteFooter';
import { ACTIVITY_PHOTOS, FALLBACK_PHOTO } from './data/defaultPhotos';
import { ACTIVITIES, LISTINGS, type DemoUser, type Listing, type MyListing } from './data/listings';
import {
  EMPTY_FILTERS,
  matchesFilters,
  matchesQuery,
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

const FavoritesPage = lazy(() => import('./components/FavoritesPage'));
const ResultsPage = lazy(() => import('./components/ResultsPage'));
const AlertsPage = lazy(() => import('./components/AlertsPage'));
const MyOffersPage = lazy(() => import('./components/MyOffersPage'));
const HostLanding = lazy(() => import('./components/HostLanding'));
const AddListingPage = lazy(() => import('./components/AddListingPage'));
const OwnerDashboard = lazy(() => import('./components/OwnerDashboard'));
const MessagesPage = lazy(() => import('./components/MessagesPage'));
const VerificationPage = lazy(() => import('./components/VerificationPage'));
const NotificationsPage = lazy(() => import('./components/NotificationsPage'));
const PaymentsPage = lazy(() => import('./components/PaymentsPage'));
const PlansPage = lazy(() => import('./components/PlansPage'));
const AdminPage = lazy(() => import('./components/AdminPage'));
const InvoicesPage = lazy(() => import('./components/InvoicesPage'));
const TenantProfilePage = lazy(() => import('./components/TenantProfilePage'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const HelpCenterPage = lazy(() => import('./components/HelpCenterPage'));
const PoliciesPage = lazy(() => import('./components/PoliciesPage'));

const FAVOURITES_KEY = 'rentiva-favourites';
const RECENT_KEY = 'rentiva-recent';
const THEME_KEY = 'rentiva-theme';
const USER_KEY = 'rentiva-user';
const ALERTS_KEY = 'rentiva-alerts';
const OFFERS_KEY = 'rentiva-offers';
const MY_LISTINGS_KEY = 'rentiva-my-listings';
const CHATS_KEY = 'rentiva-chats';
const VERIFICATION_KEY = 'rentiva-verification';
const BOOKINGS_KEY = 'rentiva-bookings';
const NOTIFICATIONS_KEY = 'rentiva-notifications';
const PAYMENTS_KEY_VAL = 'rentiva-payments';
const PLAN_KEY = 'rentiva-plan';
const FEATURED_KEY = 'rentiva-featured';
const APPROVED_KEY = 'rentiva-approved-listings';

const ACTIVITY_EN: Record<string, string> = {
  'كافيه ومطعم': 'Café & restaurant',
  'ملابس ومعرض': 'Clothing & showroom',
  'صالون وبوتيك': 'Salon & boutique',
  'ورشة ومخزن': 'Workshop & storage',
  'جراج عربية': 'Car garage',
};

{}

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

const INFO_TOPICS_EN: Record<string, InfoTopic> = {
  'مركز المساعدة': {
    title: 'Help Center',
    lines: [
      'For any question about booking, viewings or offers, message us inside the app and we will reply as soon as we can.',
      'You can follow viewing requests and offers from "My offers" and "My alerts" in the menu.',
      'All data shown right now is demo data, for display only.',
    ],
  },
  'الإلغاء والاسترداد': {
    title: 'Cancellation & refunds',
    lines: [
      'Cancelling a viewing request before its time carries no fees in this demo version.',
      'If a contract is signed, the deposit is refunded after deducting any amounts stated in the sample contract.',
      'This information is indicative demo guidance, not a binding policy.',
    ],
  },
  'الإبلاغ عن مشكلة': {
    title: 'Report a problem',
    lines: [
      'If you notice a problem in a listing or a dealing, report it here and we will review it within two business days.',
      'This demo contact sends no real data to any outside party.',
    ],
  },
  'من نحن': {
    title: 'About us',
    lines: [
      'Rentiva is an Egyptian platform for renting shops and garages between landlords and tenants, simply and transparently.',
      'Our goal is to make finding a place for your activity faster, and renting out your place easier.',
    ],
  },
  'الوظائف': {
    title: 'Jobs',
    lines: ['Our team is growing in Cairo and Alexandria. Open roles will be posted here as soon as they appear.'],
  },
  'الأخبار': {
    title: 'News',
    lines: ['The latest Rentiva news and platform updates will appear here. This version is a demo, for display only.'],
  },
  'الخصوصية': {
    title: 'Privacy',
    lines: [
      'In this demo version your data is stored only on your device and is never sent to a server.',
      'Your phone number never appears to the landlord, and all negotiation stays inside Rentiva.',
    ],
  },
  'الشروط': {
    title: 'Terms',
    lines: [
      'Using this demo version means you agree that all content is illustrative and not legally binding.',
      'Sample contracts are indicative and are not legal contracts.',
    ],
  },
};

function loadChats(): ChatThread[] {
  try {
    const raw = localStorage.getItem(CHATS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as ChatThread[]) : [];
  } catch {
    return [];
  }
}

function loadVerification(): Verification | null {
  try {
    const raw = localStorage.getItem(VERIFICATION_KEY);
    return raw ? (JSON.parse(raw) as Verification) : null;
  } catch {
    return null;
  }
}

function loadBookingListingIds(): string[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? (parsed as { listingId?: unknown }[]).flatMap((b) => (typeof b.listingId === 'string' ? [b.listingId] : []))
      : [];
  } catch {
    return [];
  }
}

function loadNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as AppNotification[]) : [];
  } catch {
    return [];
  }
}

function loadPayments(): PaymentRecord[] {
  try {
    const raw = localStorage.getItem(PAYMENTS_KEY_VAL);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as PaymentRecord[]) : [];
  } catch {
    return [];
  }
}

function loadPlan(): PlanKey {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    return raw === 'premium' || raw === 'pro' ? raw : 'free';
  } catch {
    return 'free';
  }
}

function loadFeatured(): Record<string, string> {
  try {
    const raw = localStorage.getItem(FEATURED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function loadApproved(): MyListing[] {
  try {
    const raw = localStorage.getItem(APPROVED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as MyListing[]) : [];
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

function loadRecentIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((id): id is string => typeof id === 'string'))].slice(0, 8)
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('all');
  const [activity, setActivity] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [favourites, setFavourites] = useState<string[]>(loadFavourites);
  const [recentIds, setRecentIds] = useState<string[]>(loadRecentIds);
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
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [chats, setChats] = useState<ChatThread[]>(loadChats);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [verification, setVerification] = useState<Verification | null>(loadVerification);
  const bookingListingIds = useMemo(loadBookingListingIds, []);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  // Demo hiding only (not real security): admin shows solely with ?demo-admin=1 in the URL.
  const [demoAdmin, setDemoAdmin] = useState<boolean>(hasDemoAdminFlag);
  const [compareOpen, setCompareOpen] = useState(false);
  const [invoicesOpen, setInvoicesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>(loadCompareIds);
  const [landingOpen, setLandingOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [policiesOpen, setPoliciesOpen] = useState(false);
  const [policyTopic, setPolicyTopic] = useState<PolicyKey>('cancellation');
  const [lang, setLang] = useState<Lang>(loadLang);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [heroDismissed, setHeroDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('rentiva-hero-dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [notifications, setNotifications] = useState<AppNotification[]>(loadNotifications);
  const [payments, setPayments] = useState<PaymentRecord[]>(loadPayments);
  const [planKey, setPlanKey] = useState<PlanKey>(loadPlan);
  const [featuredMap, setFeaturedMap] = useState<Record<string, string>>(loadFeatured);
  const [approvedListings, setApprovedListings] = useState<MyListing[]>(loadApproved);
  const [paymentIntent, setPaymentIntent] = useState<{
    intent: PaymentIntent;
    purpose: PaymentRecord['purpose'];
    listingId?: string;
    offerId?: string;
    plan?: PlanKey;
  } | null>(null);
  const pendingLoginAction = useRef<(() => void) | null>(null);
  const [booting, setBooting] = useState(true);
  const [infoTopic, setInfoTopic] = useState<InfoTopic | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 400);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'ar';
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title =
      lang === 'en' ? 'Rentiva — Shops & garages for rent in Egypt' : 'رينتيفا — محلات وجراجات للإيجار';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [lang]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const installApp = async () => {
    const promptEvent = installPrompt as (Event & { prompt: () => Promise<void> }) | null;
    if (!promptEvent) return;
    try {
      await promptEvent.prompt();
    } catch {
      /* التثبيت اختياري في العرض التجريبي */
    }
    setInstallPrompt(null);
  };

  const t = (key: string) => DICT[key]?.[lang] ?? key;

  useEffect(() => {
    const sync = () => setCompareIds(loadCompareIds());
    const full = () => setAppToast(lang === 'en' ? 'You can compare up to 3 places' : 'تقدر تقارن 3 أماكن بس');
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener('rentiva-compare-full', full);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener('rentiva-compare-full', full);
    };
  }, [lang]);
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

  useEffect(() => {
    try {
      localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [chats]);

  useEffect(() => {
    try {
      if (verification) localStorage.setItem(VERIFICATION_KEY, JSON.stringify(verification));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [verification]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(PAYMENTS_KEY_VAL, JSON.stringify(payments));
      localStorage.setItem(PLAN_KEY, planKey);
      localStorage.setItem(FEATURED_KEY, JSON.stringify(featuredMap));
      localStorage.setItem(APPROVED_KEY, JSON.stringify(approvedListings));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [payments, planKey, featuredMap, approvedListings]);

  const pushNotification = (
    kind: NotificationKind,
    title: string,
    body: string,
    target: NotificationTarget,
    threadId?: string,
  ) => {
    const notification: AppNotification = {
      id: `notif-${Date.now()}-${kind}`,
      kind,
      title,
      body,
      ts: Date.now(),
      read: false,
      target,
      threadId,
    };
    setNotifications((prev) => [notification, ...prev].slice(0, 60));
  };

  // Payment due reminder (demo): once per load when the next due date is within 7 days.
  useEffect(() => {
    try {
      if (localStorage.getItem('rentiva-reminders') === 'off') return;
    } catch {
      return;
    }
    const now = new Date();
    const due = new Date(now.getFullYear(), now.getMonth(), 5);
    if (now.getTime() > due.getTime()) due.setMonth(due.getMonth() + 1);
    const days = Math.ceil((due.getTime() - now.getTime()) / 86400000);
    if (days > 7) return;
    const dateId = `due-${due.getFullYear()}-${due.getMonth()}`;
    setNotifications((prev) => {
      if (prev.some((n) => n.id.startsWith(dateId))) return prev;
      return [
        {
          id: dateId,
          kind: 'payment-due' as const,
          title: lang === 'en' ? 'Payment due reminder' : 'تذكير بموعد الدفع',
          body: lang === 'en' ? `Rent is due in ${days} day(s) — track payments from the owner dashboard.` : `موعد استحقاق الإيجار القادم بعد ${days} يوم — تابع المدفوعات من لوحة المالك.`,
          ts: Date.now(),
          read: false,
          target: 'dashboard' as const,
        },
        ...prev,
      ];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyConfirmedPayment = (payment: PaymentRecord) => {
    if (payment.purpose === 'subscription' && payment.plan) {
      setPlanKey(payment.plan);
    }
    if (payment.purpose === 'featured' && payment.listingId) {
      const expiry = new Date(Date.now() + FEATURED_DAYS * 86400000).toISOString();
      setFeaturedMap((prev) => ({ ...prev, [payment.listingId as string]: expiry }));
    }
    pushNotification('payment', lang === 'en' ? 'Your payment was confirmed' : 'تم تأكيد دفعك', lang === 'en' ? `"${payment.label}" was confirmed successfully.` : `تم تأكيد «${payment.label}» بنجاح.`, 'payments');
  };

  // Simulated payment confirmation ~6s after submit (remaining-time based).
  useEffect(() => {
    const timers = payments
      .filter((p) => p.status === 'pending')
      .map((payment) =>
        window.setTimeout(() => {
          setPayments((prev) =>
            prev.map((p) => (p.id === payment.id && p.status === 'pending' ? { ...p, status: 'confirmed' as const } : p)),
          );
          applyConfirmedPayment(payment);
          setAppToast(lang === 'en' ? 'Payment done' : 'تم الدفع');
        }, Math.max(0, 6000 - (Date.now() - payment.ts))),
      );
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payments]);

  // Simulated chat reply ~3s after my last message, based on remaining time so it
  // also fires after navigating away or reloading.
  useEffect(() => {
    const timers = chats.flatMap((thread) => {
      const last = thread.messages[thread.messages.length - 1];
      if (!last || last.from !== 'me') return [];
      const delay = Math.max(0, 3000 - (Date.now() - last.ts));
      return [
        window.setTimeout(() => {
          const replyText = simulatedReply(last.text, thread.messages.length, lang);
          setChats((prev) =>
            prev.map((t) =>
              t.id === thread.id
                ? {
                    ...t,
                    unread: activeThreadId !== t.id,
                    messages: [...t.messages, { id: `reply-${Date.now()}`, from: 'them' as const, text: replyText, ts: Date.now() }],
                  }
                : t,
            ),
          );
          pushNotification('chat', lang === 'en' ? `New message from ${thread.counterpartName}` : `رسالة جديدة من ${thread.counterpartName}`, replyText, 'messages', thread.id);
        }, delay),
      ];
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [chats, activeThreadId]);

  // Simulated verification approval ~8s after submission (remaining-time based).
  useEffect(() => {
    if (!verification || verification.status !== 'pending') return;
    const created = Date.parse(verification.submittedAt);
    const delay = Number.isFinite(created) ? Math.max(0, 8000 - (Date.now() - created)) : 8000;
    const t = window.setTimeout(() => {
      setVerification((prev) => (prev && prev.status === 'pending' ? { ...prev, status: 'verified' } : prev));
      setAppToast(lang === 'en' ? 'Your account is verified' : 'تم توثيق حسابك');
      pushNotification('verification', lang === 'en' ? 'Your account is verified' : 'تم توثيق حسابك', lang === 'en' ? 'Your account is now verified and the badge shows on your account and listings.' : 'حسابك بقى موثّق وشارة التوثيق ظاهرة على حسابك وإعلاناتك.', 'verification');
    }, delay);
    return () => window.clearTimeout(t);
  }, [verification?.status, verification?.submittedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  // Simulated owner reply: schedule for the remaining time on every pending offer,
  // so it still fires after navigating away or reloading before the reply is due.
  useEffect(() => {
    const timers = savedOffers
      .filter((offer) => offer.status === 'pending')
      .map((offer) => {
        const created = Date.parse(offer.createdAt);
        const delay = Number.isFinite(created) ? Math.max(0, 4000 - (Date.now() - created)) : 4000;
        return window.setTimeout(() => {
          const reply = replyForOffer(offer);
          setSavedOffers((prev) =>
            prev.map((o) => (o.id === offer.id && o.status === 'pending' ? { ...o, ...reply } : o)),
          );
          setAppToast(replyMessage(offer, lang));
          pushNotification(
            'offer',
            lang === 'en'
              ? reply.status === 'preliminary'
                ? 'The owner preliminarily approved your offer'
                : reply.status === 'counter'
                  ? 'The owner sent a counter-offer'
                  : 'Your offer was rejected'
              : reply.status === 'preliminary'
                ? 'المالك وافق مبدئياً على عرضك'
                : reply.status === 'counter'
                  ? 'المالك رد بعرض مضاد'
                  : 'اترفض عرضك',
            replyMessage(offer, lang),
            'offers',
          );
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
    setAppToast(lang === 'en' ? 'Welcome to Rentiva' : 'أهلاً بيك في رينتيفا');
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
    setAppToast(lang === 'en' ? 'Your offer was sent to the landlord' : 'اتبعت عرضك للمالك');
  };

  const acceptCounterOffer = (id: string) => {
    setSavedOffers((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'accepted' as const } : o)));
    setAppToast(lang === 'en' ? 'Counter-offer accepted' : 'اتقبل العرض المضاد');
  };

  const rejectCounterOffer = (id: string) => {
    setSavedOffers((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'rejected' as const } : o)));
    setAppToast(lang === 'en' ? 'Counter-offer rejected' : 'اترفض العرض المضاد');
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedId(null);
    setFavoritesOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
    setResultsOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    setActiveThreadId(null);
    window.scrollTo({ top: 0 });
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setAppToast(lang === 'en' ? 'You have been logged out' : 'اتسجل خروجك');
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
      setAppToast(lang === 'en' ? 'The listing could not be saved: browser storage is full — try fewer photos' : 'الإعلان مش هيفضل محفوظ: مساحة المتصفح اتملت، جرّب صور أقل');
    }
  }, [myListings]);

  const allListings = useMemo<Listing[]>(
    () => [
      ...LISTINGS,
      ...myListings.filter((l) => l.status === 'published'),
      ...approvedListings.filter((l) => l.status === 'published'),
    ],
    [myListings, approvedListings],
  );

  const featuredFirst = (arr: Listing[]): Listing[] => {
    const now = Date.now();
    const isFeatured = (l: Listing) => {
      const expiry = featuredMap[l.id];
      return expiry ? Date.parse(expiry) > now : false;
    };
    return [...arr.filter(isFeatured), ...arr.filter((l) => !isFeatured(l))];
  };


  const closeAllViews = () => {
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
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
    if (!user) {
      requireLogin(goAddListing);
      return;
    }
    if (planKey === 'free' && myListings.length >= 1) {
      setAppToast(lang === 'en' ? 'Your free plan covers one listing — upgrade to publish more' : 'خطتك المجانية بتغطي إعلان واحد — رقّي خطتك عشان تنشر أكتر');
      closeAllViews();
      setSelectedId(null);
      setPlansOpen(true);
      window.scrollTo({ top: 0 });
      return;
    }
    goAddListing();
  };

  const openDashboard = () => {
    closeAllViews();
    setSelectedId(null);
    setDashboardOpen(true);
    window.scrollTo({ top: 0 });
  };

  const addListing = (input: NewListingInput) => {
    const normalized = input.title.trim().toLowerCase();
    if (myListings.some((l) => l.title.trim().toLowerCase() === normalized)) {
      setAppToast(lang === 'en' ? 'You already have a listing with this title' : 'عندك إعلان بنفس العنوان بالفعل');
      return;
    }
    const seed = input.sizeM2 * 7 + input.monthlyRent;
    const listing: MyListing = {
      id: `mine-${Date.now()}`,
      type: input.type,
      activity: input.activity,
      description: input.description,
      photos: input.photos,
      title: input.title,
      area: input.areaText,
      city: input.city,
      sizeM2: input.sizeM2,
      features: input.specs,
      monthlyRent: input.monthlyRent,
      depositMonths: input.depositMonths,
      commission: input.commission,
      score: 8.0,
      badge: 'جديد',
      verifiedAt: null,
      coords: { x: 15 + (seed % 70), y: 15 + ((seed >> 3) % 70) },
      ownerName: user?.name,
      status: 'published',
    };
    setMyListings((prev) => [...prev, listing]);
    setAddOpen(false);
    setHostOpen(false);
    setAppToast(lang === 'en' ? 'Your listing was published' : 'اتنشر إعلانك');
    window.scrollTo({ top: 0 });
  };

  const toggleMyListing = (id: string) => {
    setMyListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: l.status === 'published' ? 'paused' : 'published' } : l)),
    );
  };

  const openChat = (listingId: string, listingTitle: string, counterpartName: string) => {
    const existing = chats.find((c) => c.listingId === listingId && c.counterpartName === counterpartName);
    const threadId = existing?.id ?? `chat-${listingId}-${Date.now()}`;
    if (!existing) {
      const thread: ChatThread = {
        id: threadId,
        listingId,
        listingTitle,
        counterpartName,
        messages: [],
        unread: false,
      };
      setChats((prev) => [thread, ...prev]);
    }
    setActiveThreadId(threadId);
    setSelectedId(null);
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
    setResultsOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    setVerificationOpen(false);
    setMessagesOpen(true);
    window.scrollTo({ top: 0 });
  };

  const sendChatMessage = (threadId: string, rawText: string) => {
    const { text, found } = maskPhoneNumbers(rawText);
    if (found) {
      setAppToast(lang === 'en' ? 'Phone numbers are not allowed in chat — keep all contact inside Rentiva' : 'رقم الموبايل ممنوع جوه المحادثة — خلي التواصل كله داخل رينتيفا');
    }
    const message = { id: `msg-${Date.now()}`, from: 'me' as const, text, ts: Date.now() };
    setChats((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, messages: [...t.messages, message] } : t)),
    );
  };

  const selectThread = (id: string | null) => {
    setActiveThreadId(id);
    if (id) {
      setChats((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
    }
  };

  const submitVerification = (input: VerificationInput) => {
    const record: Verification = {
      name: input.name,
      role: input.role,
      maskedId: `••••••••••${input.nationalIdLast4}`,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };
    setVerification(record);
    setAppToast(lang === 'en' ? 'Verification request received, under review' : 'وصل طلب التوثيق، قيد المراجعة');
  };

  const startPayment = (next: {
    purpose: PaymentRecord['purpose'];
    title: string;
    amount: number;
    listingId?: string;
    offerId?: string;
    plan?: PlanKey;
  }) => {
    setPaymentIntent({
      intent: { title: next.title, amount: next.amount, purposeLabel: next.title },
      purpose: next.purpose,
      listingId: next.listingId,
      offerId: next.offerId,
      plan: next.plan,
    });
  };

  const submitPayment = (method: PaymentMethod, receiptName: string) => {
    if (!paymentIntent) return;
    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      purpose: paymentIntent.purpose,
      label: paymentIntent.intent.title,
      amount: paymentIntent.intent.amount,
      method,
      receiptName,
      status: 'pending',
      ts: Date.now(),
      listingId: paymentIntent.listingId,
      offerId: paymentIntent.offerId,
      plan: paymentIntent.plan,
    };
    setPayments((prev) => [record, ...prev]);
    setPaymentIntent(null);
    setAppToast(lang === 'en' ? 'Receipt received, pending confirmation' : 'وصلنا إيصالك، قيد التأكيد');
  };

  const confirmPaymentById = (id: string) => {
    const payment = payments.find((p) => p.id === id);
    if (!payment || payment.status !== 'pending') return;
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'confirmed' as const } : p)));
    applyConfirmedPayment(payment);
  };

  const rejectPaymentById = (id: string) => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'rejected' as const } : p)));
  };

  const openNotification = (notification: AppNotification) => {
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
    closeAllViews();
    setSelectedId(null);
    if (notification.target === 'offers') setOffersOpen(true);
    else if (notification.target === 'messages') {
      if (notification.threadId) setActiveThreadId(notification.threadId);
      setMessagesOpen(true);
    } else if (notification.target === 'dashboard') setDashboardOpen(true);
    else if (notification.target === 'verification') setVerificationOpen(true);
    else if (notification.target === 'payments') setPaymentsOpen(true);
    else if (notification.target === 'admin') { if (demoAdmin) setAdminOpen(true); }
    window.scrollTo({ top: 0 });
  };

  const approvePendingListing = (item: PendingListing) => {
    const listing: MyListing = {
      id: `approved-${item.id}`,
      type: item.type,
      activity: item.type === 'shop' ? 'ملابس ومعرض' : 'جراج عربية',
      title: item.title,
      area: item.area,
      city: item.city,
      sizeM2: item.sizeM2,
      features: [],
      monthlyRent: item.rent,
      depositMonths: 2,
      commission: Math.round(item.rent * 0.5),
      score: 8.0,
      badge: 'جديد',
      verifiedAt: null,
      coords: { x: 20 + (item.rent % 60), y: 20 + (item.sizeM2 % 60) },
      ownerName: item.ownerName,
      status: 'published',
    };
    setApprovedListings((prev) => [...prev, listing]);
    setAppToast(lang === 'en' ? 'Listing published after approval' : 'اتنشر الإعلان بعد الموافقة');
  };

  const filtered = useMemo(() => {
    const q = query.trim();
    return allListings.filter((l) => {
      if (tab !== 'all' && l.type !== tab) return false;
      if (activity && l.activity !== activity) return false;
      if (!matchesQuery(l, q)) return false;
      return true;
    });
  }, [allListings, tab, activity, query]);

  const shops = featuredFirst(filtered.filter((l) => l.type === 'shop'));
  const garages = featuredFirst(filtered.filter((l) => l.type === 'garage'));
  const empty = filtered.length === 0;

  const selected = selectedId ? allListings.find((l) => l.id === selectedId) ?? null : null;
  const recentListings = recentIds.flatMap((id) => {
    const listing = allListings.find((l) => l.id === id);
    return listing && (tab === 'all' || listing.type === tab) ? [listing] : [];
  });

  useEffect(() => {
    if (!selected || selected.id !== selectedId) return;
    const next = [selected.id, ...recentIds.filter((id) => id !== selected.id)].slice(0, 8);
    if (next.length !== recentIds.length || !next.every((id, index) => id === recentIds[index])) {
      setRecentIds(next);
    }
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [selectedId, selected, recentIds]);

  const openListing = (listing: Listing) => setSelectedId(listing.id);

  // Keep the URL and the visible page in sync, so Back, Forward and refresh work.
  const currentHash = hashFor(
    offersOpen ? 'offers' :
    alertsOpen ? 'alerts' :
    resultsOpen ? 'results' :
    dashboardOpen ? 'dashboard' :
    hostOpen ? 'host' :
    addOpen ? 'add' :
    messagesOpen ? 'messages' :
    verificationOpen ? 'verification' :
    notificationsOpen ? 'notifications' :
    paymentsOpen ? 'payments' :
    plansOpen ? 'plans' :
    adminOpen ? 'admin' :
    compareOpen ? 'compare' :
    invoicesOpen ? 'invoices' :
    profileOpen ? 'profile' :
    landingOpen ? 'landing' :
    helpOpen ? 'help' :
    policiesOpen ? 'policies' :
    favoritesOpen ? 'favorites' :
     null,
    // Keep the raw id (even when unmatched) so #/listing/zzz stays in the URL and can render "not found".
    selectedId,
  );
  const lastHash = useRef(currentHash);

  useEffect(() => {
    const apply = () => {
      const { page, listingId } = parseHash(window.location.hash);
      setDemoAdmin(hasDemoAdminFlag());
      setSelectedId(listingId);
      setOffersOpen(page === 'offers');
      setAlertsOpen(page === 'alerts');
      setResultsOpen(page === 'results');
      setDashboardOpen(page === 'dashboard');
      setHostOpen(page === 'host');
      setAddOpen(page === 'add');
      setMessagesOpen(page === 'messages');
      setVerificationOpen(page === 'verification');
      setNotificationsOpen(page === 'notifications');
      setPaymentsOpen(page === 'payments');
      setPlansOpen(page === 'plans');
      setAdminOpen(page === 'admin' && hasDemoAdminFlag());
      setCompareOpen(page === 'compare');
      setInvoicesOpen(page === 'invoices');
      setProfileOpen(page === 'profile');
      setLandingOpen(page === 'landing');
      setHelpOpen(page === 'help');
      setPoliciesOpen(page === 'policies');
      setFavoritesOpen(page === 'favorites');
    };
    apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  useEffect(() => {
    if (lastHash.current === currentHash) return;
    lastHash.current = currentHash;
    if ((window.location.hash || '#/') !== currentHash) window.history.pushState(null, '', currentHash);
  }, [currentHash]);


  const favouriteListings = allListings.filter((l) => favourites.includes(l.id));

  const resultListings = useMemo(
    () =>
      featuredFirst(
        sortListings(
          allListings.filter((l) => matchesFilters(l, { tab, activity, query, chips: extraChips, filters: appliedFilters })),
          sort,
        ),
      ),
    // featuredFirst reads featuredMap; include it via allListings-adjacent dep below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allListings, tab, activity, query, extraChips, appliedFilters, sort, featuredMap],
  );

  const countFor = (draft: FilterState) =>
    allListings.filter((l) => matchesFilters(l, { tab, activity, query, chips: extraChips, filters: draft })).length;

  const openResults = () => {
    setResultsOpen(true);
    setFavoritesOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    window.scrollTo({ top: 0 });
  };

  const clearAllSearch = () => {
    setAppliedFilters(EMPTY_FILTERS);
    setExtraChips([]);
    setActivity(null);
    setTab('all');
  };

  const applyQuickFilter = (chip: string | null, maxPrice = '') => {
    setAppliedFilters({ ...EMPTY_FILTERS, maxPrice });
    setExtraChips(chip ? [chip] : []);
    openResults();
    setResultsMapOpen(false);
  };

  const openHomeMap = () => {
    setAppliedFilters(EMPTY_FILTERS);
    setExtraChips([]);
    openResults();
    setResultsMapOpen(true);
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
    setAppToast(lang === 'en' ? 'Search saved as an alert' : 'اتحفظ البحث كتنبيه');
  };

  const goHome = () => {
    setSelectedId(null);
    setFavoritesOpen(false);
    setResultsOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
    setHostOpen(false);
    setAddOpen(false);
    setDashboardOpen(false);
    window.scrollTo({ top: 0 });
  };

  const openFavoritesView = () => {
    setSelectedId(null);
    setResultsOpen(false);
    setAlertsOpen(false);
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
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
    setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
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
    setInfoTopic((lang === 'en' ? INFO_TOPICS_EN[label] : INFO_TOPICS[label]) ?? { title: label, lines: [lang === 'en' ? 'Demo page inside Rentiva.' : 'صفحة تجريبية للعرض داخل رينتيفا.'] });
  };

  const mobileNavActive: MobileNavKey = favoritesOpen
    ? 'favorites'
    : messagesOpen
      ? 'messages'
      : alertsOpen
        ? 'alerts'
        : offersOpen
          ? 'offers'
          : profileOpen
            ? 'account'
            : 'explore';

  return (
    <div className="page">
      <LangContext.Provider value={{ lang, t, setLang }}>
      <Header
        tab={tab}
        onTabChange={(t) => {
          setTab(t);
          setFavoritesOpen(false);
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          scrollToTopSmooth();
        }}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        user={user}
        onProfileClick={() => (user ? setAppToast(`أهلاً بيك، ${user.name}`) : setLoginOpen(true))}
        onOpenFavorites={() => {
          setSelectedId(null);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          setFavoritesOpen(true);
        }}
        onOpenHost={openHost}
        onOpenDashboard={openDashboard}
        onOpenHelp={() => {
          closeAllViews();
          setSelectedId(null);
          setHelpOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenMessages={() => {
          setActiveThreadId(null);
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          setMessagesOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenVerification={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setAlertsOpen(false);
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          setVerificationOpen(true);
          window.scrollTo({ top: 0 });
        }}
        verified={verification?.status === 'verified'}
        notificationCount={notifications.filter((n) => !n.read).length}
        onOpenNotifications={() => {
          closeAllViews();
          setSelectedId(null);
          setNotificationsOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenPayments={() => {
          closeAllViews();
          setSelectedId(null);
          setPaymentsOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenPlans={() => {
          closeAllViews();
          setSelectedId(null);
          setPlansOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenAdmin={() => {
          if (!demoAdmin) return;
          closeAllViews();
          setSelectedId(null);
          setAdminOpen(true);
          window.scrollTo({ top: 0 });
        }}
        showAdmin={demoAdmin}
        onOpenCompare={() => {
          closeAllViews();
          setSelectedId(null);
          setCompareOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenInvoices={() => {
          closeAllViews();
          setSelectedId(null);
          setInvoicesOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenProfile={() => {
          closeAllViews();
          setSelectedId(null);
          setProfileOpen(true);
          window.scrollTo({ top: 0 });
        }}
        lang={lang}
        onSetLang={setLang}
        canInstall={!!installPrompt}
        onInstallApp={installApp}
        onOpenLanding={() => {
          closeAllViews();
          setSelectedId(null);
          setLandingOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenAlerts={() => {
          setSelectedId(null);
          setFavoritesOpen(false);
          setResultsOpen(false);
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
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
          setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
          setHostOpen(false);
          setAddOpen(false);
          setDashboardOpen(false);
          window.scrollTo({ top: 0 });
        }}
      />

      <Suspense fallback={<div style={{ minHeight: '60vh' }} aria-hidden="true" />}>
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
          onOpenChat={(listing, counterpartName) => openChat(listing.id, listing.title, counterpartName)}
          canReview={
            bookingListingIds.includes(selected.id) ||
            savedOffers.some((o) => o.listingId === selected.id)
          }
          onViewingBooked={(listing) =>
            pushNotification('viewing', lang === 'en' ? 'Viewing confirmed' : 'تم تأكيد معاينة', lang === 'en' ? `A viewing was booked for "${listing.title}".` : `تم حجز معاينة لـ«${listing.title}».`, 'dashboard')
          }
          onReportReceived={(listing) =>
            pushNotification('report', lang === 'en' ? 'New report received' : 'وصل بلاغ جديد', lang === 'en' ? `A report about "${listing.title}" was received and is under review.` : `تم استلام بلاغ عن «${listing.title}» وقيد المراجعة.`, 'admin')
          }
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
            setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
            window.scrollTo({ top: 0 });
          }}
          onChat={(offer) => openChat(offer.listingId, offer.listingTitle, lang === 'en' ? 'Owner' : 'المالك')}
          onPayCommission={(offer) => {
            const agreed = offer.counterAmount ?? offer.amount;
            startPayment({
              purpose: 'commission',
              title: lang === 'en' ? `Commission for "${offer.listingTitle}"` : `عمولة عن «${offer.listingTitle}»`,
              amount: commissionFor(agreed),
              listingId: offer.listingId,
              offerId: offer.id,
            });
          }}
          paidOfferIds={payments
            .filter((p) => p.purpose === 'commission' && p.status !== 'rejected' && p.offerId)
            .map((p) => p.offerId as string)}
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
          activity={activity}
          maxPrice={appliedFilters.maxPrice}
          onTypeChange={(nextTab, nextActivity) => {
            setTab(nextTab);
            setActivity(nextActivity);
          }}
          onMaxPriceChange={(maxPrice) => setAppliedFilters((f) => ({ ...f, maxPrice }))}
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
          verified={verification?.status === 'verified'}
          onChat={(listingId, listingTitle, counterpartName) => openChat(listingId, listingTitle, counterpartName)}
          platformPayments={payments}
          featuredMap={featuredMap}
          onBoost={(listing) =>
            startPayment({
              purpose: 'featured',
              title: lang === 'en' ? `Feature "${listing.title}" for a week` : `تمييز «${listing.title}» لمدة أسبوع`,
              amount: FEATURED_PRICE,
              listingId: listing.id,
            })
          }
          onNotifyViewing={(request) =>
            pushNotification(
              'viewing',
              lang === 'en' ? 'Viewing confirmed' : 'تم تأكيد معاينة',
              lang === 'en'
                ? `You confirmed ${request.visitorName}'s viewing for "${request.listingTitle}" on ${request.date} at ${request.time}.`
                : `أكدت معاينة ${request.visitorName} لـ«${request.listingTitle}» يوم ${request.date} الساعة ${request.time}.`,
              'dashboard',
            )
          }
          onToggleMyListing={toggleMyListing}
          onAddListing={openAddListing}
          onLoginClick={() => setLoginOpen(true)}
        />
      ) : hostOpen ? (
        <HostLanding onStart={openAddListing} />
      ) : addOpen ? (
        <AddListingPage
          existingTitles={myListings.map((l) => l.title)}
          onSubmitListing={addListing}
          onCancel={() => {
            setAddOpen(false);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : messagesOpen ? (
        <MessagesPage
          user={user}
          chats={chats}
          activeThreadId={activeThreadId}
          onSelectThread={selectThread}
          onSendMessage={sendChatMessage}
          onLoginClick={() => setLoginOpen(true)}
          onExplore={goHome}
        />
      ) : verificationOpen ? (
        <VerificationPage
          user={user}
          verification={verification}
          onSubmitVerification={submitVerification}
          onLoginClick={() => setLoginOpen(true)}
        />
      ) : notificationsOpen ? (
        <NotificationsPage
          user={user}
          notifications={notifications}
          onOpenNotification={openNotification}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          onLoginClick={() => setLoginOpen(true)}
        />
      ) : paymentsOpen ? (
        <PaymentsPage
          user={user}
          payments={payments}
          onLoginClick={() => setLoginOpen(true)}
          onExplore={goHome}
        />
      ) : plansOpen ? (
        <PlansPage
          user={user}
          currentPlan={planKey}
          onUpgrade={(plan) => {
            const info = { premium: 299, pro: 599, free: 0 }[plan];
            startPayment({
              purpose: 'subscription',
              title: plan === 'free' ? 'الرجوع للخطة المجانية' : `الاشتراك في خطة ${plan === 'premium' ? 'مميز' : 'احترافي'}`,
              amount: info,
              plan,
            });
          }}
          onLoginClick={() => setLoginOpen(true)}
        />
      ) : adminOpen && demoAdmin ? (
        <AdminPage
          payments={payments}
          stats={{
            listings: allListings.length,
            users: 1240 + myListings.length * 3 + approvedListings.length * 2 + (user ? 1 : 0),
            offers: savedOffers.length,
            revenue: payments.filter((p) => p.status === 'confirmed').reduce((sum, p) => sum + p.amount, 0),
          }}
          onApproveListing={approvePendingListing}
          onConfirmPayment={confirmPaymentById}
          onRejectPayment={rejectPaymentById}
        />
      ) : compareOpen ? (
        <ComparePage
          listings={compareIds
            .map((id) => allListings.find((l) => l.id === id))
            .filter((l): l is Listing => Boolean(l))}
          featuredIds={Object.keys(featuredMap).filter((id) => {
            const expiry = featuredMap[id];
            return expiry ? Date.parse(expiry) > Date.now() : false;
          })}
          onRemove={(id) => saveCompareIds(compareIds.filter((x) => x !== id))}
          onClear={() => saveCompareIds([])}
          onOpen={openListing}
          onBack={goHome}
          notify={setAppToast}
        />
      ) : invoicesOpen ? (
        <InvoicesPage
          user={user}
          payments={payments}
          onLoginClick={() => setLoginOpen(true)}
          onExplore={goHome}
        />
      ) : profileOpen ? (
        <TenantProfilePage
          user={user}
          onLoginClick={() => setLoginOpen(true)}
          onSaved={() => setAppToast(lang === 'en' ? 'Your profile was saved' : 'اتحفظ ملفك')}
        />
      ) : landingOpen ? (
        <LandingPage
          listings={allListings}
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
          onOpen={openListing}
          onSearch={(q) => {
            setQuery(q);
            closeAllViews();
            setResultsOpen(true);
            window.scrollTo({ top: 0 });
          }}
          onListPlace={openHost}
        />
      ) : helpOpen ? (
        <HelpCenterPage user={user} onLoginClick={() => setLoginOpen(true)} />
      ) : policiesOpen ? (
        <PoliciesPage initialPolicy={policyTopic} />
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
      ) : selectedId ? (
        <div className="favorites-page">
          <div className="favorites-container">
            <div className="favorites-empty">
              <EmptyState kind="search" />
              <h2 className="favorites-h2">{lang === 'en' ? 'This place was not found' : 'المكان ده مش موجود'}</h2>
              <p className="favorites-muted">
                {lang === 'en'
                  ? 'The link may be old or the listing may have been removed. Head back home and browse the latest places.'
                  : 'الرابط ممكن يكون قديم أو الإعلان اتشال. ارجع للرئيسية وتصفح أحدث الأماكن.'}
              </p>
              <button type="button" className="favorites-primary-btn" onClick={goHome}>
                {lang === 'en' ? 'Back to home' : 'ارجع للرئيسية'}
              </button>
            </div>
          </div>
        </div>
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
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          onSubmitSearch={openResults}
          tab={tab}
          activity={activity}
          maxPrice={appliedFilters.maxPrice}
          onTypeChange={(nextTab, nextActivity) => {
            setTab(nextTab);
            setActivity(nextActivity);
          }}
          onMaxPriceChange={(maxPrice) => setAppliedFilters((f) => ({ ...f, maxPrice }))}
        />

        <div className="home-quick-filters" aria-label={lang === 'en' ? 'Quick filters' : 'فلاتر سريعة'}>
          <button type="button" className="home-quick-filter" onClick={openHomeMap}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
              <path d="M9 3v15M15 6v15" />
            </svg>
            <span>{lang === 'en' ? 'Show map' : 'شوف على الخريطة'}</span>
          </button>
          <button type="button" className="home-quick-filter" onClick={() => applyQuickFilter(null, '10000')}>
            {lang === 'en' ? 'Under EGP 10k' : 'أقل من 10 آلاف'}
          </button>
          <button type="button" className="home-quick-filter" onClick={() => applyQuickFilter('verified')}>
            {lang === 'en' ? 'Visit verified' : 'موثّق بزيارة'}
          </button>
          <button type="button" className="home-quick-filter" onClick={() => applyQuickFilter('outdoor')}>
            {lang === 'en' ? 'Outdoor' : 'أوت دور'}
          </button>
          <button type="button" className="home-quick-filter" onClick={() => applyQuickFilter('quality85')}>
            {lang === 'en' ? 'Place score 85+' : 'درجة مكان 85+'}
          </button>
        </div>

        {!heroDismissed && (
          <section className="home-hero-band">
            <img className="home-hero-img" src={FALLBACK_PHOTO} alt="" />
            <div className="home-hero-text">
              <h1 className="home-hero-title">
                {lang === 'en' ? 'Find your next shop or garage in Egypt' : 'لاقي محلك أو جراجك الجاي في مصر'}
              </h1>
              <p className="home-hero-sub">
                {lang === 'en'
                  ? 'Verified demo listings, honest prices and offers — all inside Rentiva.'
                  : 'إعلانات موثقة تجريبياً وأسعار واضحة وعروض — كل ده جوه رينتيفا.'}
              </p>
              <button
                type="button"
                className="home-hero-cta"
                onClick={() => {
                  try {
                    localStorage.setItem('rentiva-hero-dismissed', '1');
                  } catch {
                    /* التخزين المحلي غير متاح */
                  }
                  setHeroDismissed(true);
                  closeAllViews();
                  setLandingOpen(true);
                  window.scrollTo({ top: 0 });
                }}
              >
                {lang === 'en' ? 'About Rentiva' : 'عن رينتيفا'}
              </button>
            </div>
            <button
              type="button"
              className="home-hero-dismiss"
              onClick={() => {
                try {
                  localStorage.setItem('rentiva-hero-dismissed', '1');
                } catch {
                  /* التخزين المحلي غير متاح */
                }
                setHeroDismissed(true);
              }}
              aria-label={lang === 'en' ? 'Dismiss' : 'إغلاق'}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </section>
        )}

        <Rail title={t('railActivities')}>
          {ACTIVITIES.map((a) => (
            <button
              key={a}
              type="button"
              className={`activity-tile ${activity === a ? 'is-active' : ''}`}
              onClick={() => setActivity((cur) => (cur === a ? null : a))}
              aria-pressed={activity === a}
            >
              <span className="activity-photo">
                <img
                  src={ACTIVITY_PHOTOS[a] ?? FALLBACK_PHOTO}
                  alt=""
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PHOTO;
                  }}
                />
              </span>
              <span className="activity-label">
                {lang === 'en' ? ACTIVITY_EN[a] ?? a : a}
                {activity === a && <span className="activity-dot" aria-hidden="true" />}
              </span>
            </button>
          ))}
        </Rail>

        <div key={tab} className="tab-content">
          {recentListings.length > 0 && (
            <Rail title={lang === 'en' ? 'Recently viewed' : 'شوفت مؤخراً'}>
              {recentListings.map((l) => (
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

          {shops.length > 0 && (
            <Rail title={t('railShopsOct')}>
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
            <Rail title={t('railGaragesZayed')}>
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

          {empty && <p className="empty-state">{t('noPlaces')}</p>}
        </div>
      </main>
      </>
      )}
      </Suspense>

      <SiteFooter
        onOpenDashboard={openDashboard}
        onOpenHost={openHost}
        onOpenInfoLink={openInfoLink}
        onOpenLanding={() => {
          closeAllViews();
          setSelectedId(null);
          setLandingOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenHelp={() => {
          closeAllViews();
          setSelectedId(null);
          setHelpOpen(true);
          window.scrollTo({ top: 0 });
        }}
        onOpenPolicies={(topic) => {
          setPolicyTopic((topic as PolicyKey) ?? 'cancellation');
          closeAllViews();
          setSelectedId(null);
          setPoliciesOpen(true);
          window.scrollTo({ top: 0 });
        }}
        canInstall={!!installPrompt}
        onInstallApp={installApp}
      />

      {!selected && (
        <MobileNav
          active={mobileNavActive}
          onExplore={goHome}
          onFavorites={openFavoritesView}
          onMessages={() => {
            setActiveThreadId(null);
            setSelectedId(null);
            setFavoritesOpen(false);
            setResultsOpen(false);
            setAlertsOpen(false);
            setOffersOpen(false); setMessagesOpen(false); setNotificationsOpen(false); setPaymentsOpen(false); setPlansOpen(false); setAdminOpen(false); setCompareOpen(false); setInvoicesOpen(false); setProfileOpen(false); setLandingOpen(false); setHelpOpen(false); setPoliciesOpen(false); setVerificationOpen(false);
            setHostOpen(false);
            setAddOpen(false);
            setDashboardOpen(false);
            setMessagesOpen(true);
            window.scrollTo({ top: 0 });
          }}
          onAlerts={openAlertsView}
          onOffers={openOffersView}
          onAccount={() => {
            if (user) {
              closeAllViews();
              setSelectedId(null);
              setProfileOpen(true);
              window.scrollTo({ top: 0 });
            } else {
              setLoginOpen(true);
            }
          }}
        />
      )}

      {!selected && !compareOpen && compareIds.length > 0 && (
        <CompareBar
          count={compareIds.length}
          onOpen={() => {
            closeAllViews();
            setCompareOpen(true);
            window.scrollTo({ top: 0 });
          }}
          onClear={() => saveCompareIds([])}
        />
      )}

      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />

      <PaymentModal
        intent={paymentIntent?.intent ?? null}
        onClose={() => setPaymentIntent(null)}
        onSubmit={submitPayment}
      />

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
      </LangContext.Provider>
    </div>
  );
}
