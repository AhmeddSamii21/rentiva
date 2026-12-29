import { useMemo, useState } from 'react';
import { formatNumber, type Listing } from '../data/listings';
import { useLang } from '../data/i18n';
import { HERO_PHOTO } from '../data/defaultPhotos';
import ListingCard from './ListingCard';

interface Props {
  listings: Listing[];
  favourites: string[];
  onToggleFavourite: (id: string) => void;
  onOpen: (listing: Listing) => void;
  onSearch: (query: string) => void;
  onListPlace: () => void;
}

const COPY = {
  heroTitle: { ar: 'محلك أو جراجك القادم… هنا', en: 'Your next shop or garage is here' },
  heroSub: {
    ar: 'رينتيفا بيجمع ملاك ومستأجرين الشقق التجارية في مصر: دوّر، قارن، قدم عرضك، واحجز معاينتك — كله في مكان واحد.',
    en: 'Rentiva connects landlords and tenants across Egypt: search, compare, make an offer and book a viewing — all in one place.',
  },
  heroCta: { ar: 'ابدأ الاستكشاف', en: 'Start exploring' },
  hostCta: { ar: 'اعرض مكانك', en: 'List your place' },
  searchPlaceholder: { ar: 'دوّر على منطقة…', en: 'Search an area…' },
  statListings: { ar: 'إعلان متاح', en: 'Live listings' },
  statCities: { ar: 'مدينة', en: 'Cities' },
  statAvg: { ar: 'متوسط الإيجار', en: 'Average rent' },
  howTenant: { ar: 'للمستأجر', en: 'For tenants' },
  howOwner: { ar: 'للمالك', en: 'For owners' },
  featured: { ar: 'إعلانات مميزة', en: 'Featured listings' },
  testimonials: { ar: 'قالوا عن رينتيفا', en: 'What people say' },
  faq: { ar: 'أسئلة شائعة', en: 'FAQ' },
  ctaTitle: { ar: 'جاهز تبدأ؟', en: 'Ready to start?' },
  ctaSub: { ar: 'سواء بتدور على مكان أو عندك مكان فاضي — رينتيفا في صفك.', en: 'Whether you are looking for a place or have one empty — Rentiva has you covered.' },
} as const;

const TENANT_STEPS = [
  { ar: 'دوّر بالموقع والميزانية والنشاط', en: 'Search by area, budget and activity' },
  { ar: 'قارن الأسعار والمواصفات واحجز معاينة', en: 'Compare prices and specs, then book a viewing' },
  { ar: 'قدّم عرضك وتفاوض جوه المنصة بأمان', en: 'Make an offer and negotiate safely in-app' },
];
const OWNER_STEPS = [
  { ar: 'انشر إعلانك مع تقدير تجريبي لدخلك', en: 'List your place with a demo earnings estimate' },
  { ar: 'استقبل المعاينات والعروض وتابعها من لوحتك', en: 'Receive viewings and offers in your dashboard' },
  { ar: 'وقّع العقد النموذجي وتابع الإيجار والصيانة', en: 'Sign the sample contract and track rent & maintenance' },
];

const TESTIMONIALS = [
  {
    name: { ar: 'أحمد م.', en: 'Ahmed M.' },
    role: { ar: 'مستأجر — كافيه في 6 أكتوبر', en: 'Tenant — café in 6th of October' },
    text: {
      ar: 'لقيت المحل المناسب في أسبوع، والمعاينة اتأكدت من غير أي لف ودوران.',
      en: 'Found the right shop in a week, and the viewing was confirmed with zero hassle.',
    },
  },
  {
    name: { ar: 'سارة ع.', en: 'Sarah A.' },
    role: { ar: 'مالكة — جراج في الشيخ زايد', en: 'Landlord — garage in Sheikh Zayed' },
    text: {
      ar: 'نشرت الجراج واستقبلت عروض جدية من أول يوم. تجربة مريحة وآمنة.',
      en: 'Listed my garage and received serious offers from day one. Smooth and safe.',
    },
  },
  {
    name: { ar: 'محمود خ.', en: 'Mahmoud K.' },
    role: { ar: 'مستأجر — ورشة في مدينة نصر', en: 'Tenant — workshop in Nasr City' },
    text: {
      ar: 'المقارنة والعروض وفّروا عليّ وقت كتير، والتفاوض كله جوه رينتيفا.',
      en: 'Comparing and offers saved me so much time, and all negotiation stayed in Rentiva.',
    },
  },
];

const FAQS = [
  {
    q: { ar: 'إزاي بحجز معاينة؟', en: 'How do I book a viewing?' },
    a: {
      ar: 'افتح أي إعلان واختر يوماً وميعاداً متاحاً من تقويم المعاينة، وهيتأكد الحجز فوراً.',
      en: 'Open any listing, pick an available day and slot from the viewing calendar, and it is confirmed instantly.',
    },
  },
  {
    q: { ar: 'هل التفاوض آمن؟', en: 'Is negotiation safe?' },
    a: {
      ar: 'كل التفاوض والعروض جوه رينتيفا، وبياناتك لا تظهر للطرف الآخر. ما تحوّلش فلوس بره المنصة أبداً.',
      en: 'All negotiation and offers stay inside Rentiva and your data is never shown to the other side. Never transfer money outside the platform.',
    },
  },
  {
    q: { ar: 'هل الإعلانات حقيقية؟', en: 'Are the listings real?' },
    a: {
      ar: 'هذه النسخة تجريبية والبيانات للعرض فقط، والإعلانات الموثقة بزيارة تم التحقق منها في العرض.',
      en: 'This is a demo version and all data is for display only; visit-verified listings were checked in the demo.',
    },
  },
];

export default function LandingPage({ listings, favourites, onToggleFavourite, onOpen, onSearch, onListPlace }: Props) {
  const { lang } = useLang();
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const L = (pair: { ar: string; en: string }) => (lang === 'en' ? pair.en : pair.ar);

  const featured = useMemo(() => [...listings].sort((a, b) => b.score - a.score).slice(0, 4), [listings]);
  const cities = useMemo(() => new Set(listings.map((l) => l.city)).size, [listings]);
  const avgRent = useMemo(
    () => (listings.length ? Math.round(listings.reduce((s, l) => s + l.monthlyRent, 0) / listings.length) : 0),
    [listings],
  );

  const submitSearch = () => onSearch(query.trim());

  return (
    <div className="favorites-page landing-page">
      <div className="landing-container">
        <section className="landing-hero">
          <h1 className="landing-hero-title">{L(COPY.heroTitle)}</h1>
          <p className="landing-hero-sub">{L(COPY.heroSub)}</p>
          <div className="landing-search" role="search">
            <input
              type="text"
              className="landing-search-input"
              placeholder={L(COPY.searchPlaceholder)}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitSearch();
                }
              }}
              aria-label={L(COPY.searchPlaceholder)}
            />
            <button type="button" className="landing-search-btn" onClick={submitSearch}>
              {lang === 'en' ? 'Search' : 'ابحث'}
            </button>
          </div>
          <div className="landing-hero-art" aria-hidden="true">
            <img src={HERO_PHOTO} alt="" loading="eager" />
          </div>
        </section>

        <section className="landing-stats" aria-label={lang === 'en' ? 'Stats' : 'أرقام'}>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-value">{listings.length}</span>
            <span className="dashboard-stat-label">{L(COPY.statListings)}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-value">{cities}</span>
            <span className="dashboard-stat-label">{L(COPY.statCities)}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-value">{lang === 'en' ? `EGP ${formatNumber(avgRent)}` : `${formatNumber(avgRent)} ج`}</span>
            <span className="dashboard-stat-label">{L(COPY.statAvg)}</span>
          </div>
        </section>

        <section className="landing-how">
          <div className="landing-how-card">
            <h2>{L(COPY.howTenant)}</h2>
            <ol>
              {TENANT_STEPS.map((s) => (
                <li key={s.en}>{L(s)}</li>
              ))}
            </ol>
          </div>
          <div className="landing-how-card">
            <h2>{L(COPY.howOwner)}</h2>
            <ol>
              {OWNER_STEPS.map((s) => (
                <li key={s.en}>{L(s)}</li>
              ))}
            </ol>
          </div>
        </section>

        <section>
          <h2 className="landing-section-title">{L(COPY.featured)}</h2>
          <div className="rail-track landing-featured-track">
            {featured.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                favourite={favourites.includes(listing.id)}
                onToggleFavourite={onToggleFavourite}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>

        <section>
          <h2 className="landing-section-title">{L(COPY.testimonials)}</h2>
          <div className="landing-testimonials">
            {TESTIMONIALS.map((t) => (
              <article key={t.name.en} className="landing-testimonial-card">
                <span className="review-avatar" aria-hidden="true">
                  {L(t.name).charAt(0)}
                </span>
                <div>
                  <p className="landing-testimonial-name">{L(t.name)}</p>
                  <p className="landing-testimonial-role">{L(t.role)}</p>
                  <p className="landing-testimonial-text">{L(t.text)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="host-faq landing-faq">
          <h2 className="landing-section-title">{L(COPY.faq)}</h2>
          {FAQS.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div key={faq.q.en} className="host-faq-item">
                <button type="button" className="host-faq-q" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open}>
                  <span>{L(faq.q)}</span>
                  <span className={`host-faq-chevron ${open ? 'is-open' : ''}`} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>
                {open && <p className="host-faq-a">{L(faq.a)}</p>}
              </div>
            );
          })}
        </section>

        <section className="landing-cta">
          <h2>{L(COPY.ctaTitle)}</h2>
          <p>{L(COPY.ctaSub)}</p>
          <div className="landing-cta-actions">
            <button type="button" className="host-cta-btn" onClick={() => onSearch('')}>
              {L(COPY.heroCta)}
            </button>
            <button type="button" className="offer-btn landing-cta-host" onClick={onListPlace}>
              {L(COPY.hostCta)}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
