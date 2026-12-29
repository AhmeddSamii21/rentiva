import { useState } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';
import { locationScore } from '../data/searchFilters';
import ListingArt from './ListingArt';
import { photosFor } from '../data/defaultPhotos';
import { activityName, formatMoney, placeNameFor, translateFeature, translateVerifiedAt, useLang } from '../data/i18n';
import { shareOrCopy } from '../data/share';

interface BarProps {
  count: number;
  onOpen: () => void;
  onClear: () => void;
}

export function CompareBar({ count, onOpen, onClear }: BarProps) {
  const { lang, t } = useLang();
  const en = lang === 'en';
  if (count === 0) return null;
  return (
    <div className="compare-bar" role="region" aria-label={en ? 'Compare bar' : 'شريط المقارنة'}>
      <span className="compare-bar-text">{en ? `Compare (${count} of 3)` : `مقارنة (${count} من 3)`}</span>
      <button type="button" className="compare-bar-open" onClick={onOpen} disabled={count < 2}>
        {en ? 'Compare now' : 'قارن دلوقتي'}
      </button>
      <button type="button" className="compare-bar-clear" onClick={onClear} aria-label={en ? 'Clear comparison' : 'مسح المقارنة'}>
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
      <span className="sr-only">{t('compare')}</span>
    </div>
  );
}

function ComparePhoto({ listing }: { listing: Listing }) {
  const { t, lang } = useLang();
  const isRtl = lang === 'ar';
  const [index, setIndex] = useState(0);
  const count = photosFor(listing).length;
  const step = (dir: 1 | -1) => (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIndex((i) => (count > 0 ? ((i + dir) % count + count) % count : 0));
  };
  // Physical positioning is in CSS ([dir=rtl] swaps left/right px for is-next/is-prev):
  // Arabic: NEXT on LEFT ‹ advances (+1), PREVIOUS on RIGHT › returns (-1)
  // English: NEXT on RIGHT › advances (+1), PREVIOUS on LEFT ‹ returns (-1)
  return (
    <span className="compare-photo-wrap">
      <ListingArt listing={listing} index={index} seed={listing.id} />
      {count > 1 && (
        <>
          <button type="button" className="carousel-arrow is-prev" onClick={step(-1)} aria-label={t('previousPhoto')}>
            <span aria-hidden="true">{isRtl ? '‹' : '‹'}</span>
          </button>
          <button type="button" className="carousel-arrow is-next" onClick={step(1)} aria-label={t('nextPhoto')}>
            <span aria-hidden="true">{isRtl ? '›' : '›'}</span>
          </button>
        </>
      )}
    </span>
  );
}

interface PageProps {
  listings: Listing[];
  featuredIds: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpen: (listing: Listing) => void;
  onBack: () => void;
  notify: (message: string) => void;
}

export default function ComparePage({ listings, featuredIds, onRemove, onClear, onOpen, onBack, notify }: PageProps) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [shareMsg, setShareMsg] = useState('');
  const titleOf = (l: Listing) => (en && l.titleEn ? l.titleEn : l.title);

  const shareComparison = async () => {
    const text = en
      ? `Rentiva place comparison:\n${listings.map((l) => `• ${titleOf(l)} — EGP ${formatNumber(l.monthlyRent)}/month (${placeNameFor(l.area, lang)}, ${placeNameFor(l.city, lang)})`).join('\n')}`
      : `مقارنة أماكن على رينتيفا:\n${listings.map((l) => `• ${l.title} — ${formatNumber(l.monthlyRent)} ج/شهر (${l.area}، ${l.city})`).join('\n')}`;
    const result = await shareOrCopy(en ? 'Rentiva comparison' : 'مقارنة رينتيفا', text);
    const msg =
      result === 'copied'
        ? en
          ? 'Comparison copied'
          : 'اتنسخت المقارنة'
        : result === 'shared'
          ? en
            ? 'Comparison shared'
            : 'اتشاركت المقارنة'
          : en
            ? 'Could not share'
            : 'تعذرت المشاركة';
    setShareMsg(msg);
    notify(msg);
  };

  if (listings.length === 0) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'Compare' : 'قارن'}</h1>
          <p className="favorites-muted">{en ? 'No places selected yet. Tap "Compare" on any place and it will appear here.' : 'لسه ما اخترت أماكن للمقارنة. دوس «قارن» على أي مكان وهتلاقيه هنا.'}</p>
          <button type="button" className="favorites-primary-btn" onClick={onBack}>
            {en ? 'Explore places' : 'استكشف الأماكن'}
          </button>
        </div>
      </div>
    );
  }

  const bestLow = (values: number[]) => Math.min(...values);
  const bestHigh = (values: number[]) => Math.max(...values);
  const money = (v: number) => formatMoney(v, lang);

  const rows: {
    label: string;
    values: (string | number)[];
    best?: number;
    numeric?: boolean;
  }[] = [
    {
      label: en ? 'Monthly rent' : 'الإيجار الشهري',
      values: listings.map((l) => money(l.monthlyRent)),
      best: bestLow(listings.map((l) => l.monthlyRent)),
      numeric: true,
    },
    {
      label: en ? 'First payment' : 'أول دفعة',
      values: listings.map((l) => money(firstPayment(l))),
      best: bestLow(listings.map((l) => firstPayment(l))),
      numeric: true,
    },
    {
      label: en ? 'Area' : 'المنطقة',
      values: listings.map((l) => (en ? `${placeNameFor(l.area, lang)}, ${placeNameFor(l.city, lang)}` : `${l.area}، ${l.city}`)),
    },
    {
      label: en ? 'Price per m²' : 'السعر لكل متر',
      values: listings.map((l) => (en ? `EGP ${formatNumber(Math.round(l.monthlyRent / Math.max(1, l.sizeM2)))}/m²` : `${formatNumber(Math.round(l.monthlyRent / Math.max(1, l.sizeM2)))} ج/م²`)),
      best: bestLow(listings.map((l) => Math.round(l.monthlyRent / Math.max(1, l.sizeM2)))),
      numeric: true,
    },
    {
      label: en ? 'Location score' : 'درجة الموقع',
      values: listings.map((l) => `${locationScore(l)}/100`),
      best: bestHigh(listings.map((l) => locationScore(l))),
      numeric: true,
    },
    {
      label: en ? 'Size' : 'المساحة',
      values: listings.map((l) => (en ? `${formatNumber(l.sizeM2)} m²` : `${formatNumber(l.sizeM2)} م²`)),
      best: bestHigh(listings.map((l) => l.sizeM2)),
      numeric: true,
    },
    {
      label: en ? 'Type & activity' : 'النوع والنشاط',
      values: listings.map((l) => `${l.type === 'shop' ? (en ? 'Shop' : 'محل') : en ? 'Garage' : 'جراج'} · ${activityName(l.activity, lang)}`),
    },
    {
      label: en ? 'Deposit' : 'التأمين',
      values: listings.map((l) => (en ? `${l.depositMonths} × month` : `${l.depositMonths} × شهر`)),
    },
    {
      label: en ? 'Commission' : 'العمولة',
      values: listings.map((l) => money(l.commission)),
    },
    {
      label: en ? 'Features' : 'المواصفات',
      values: listings.map((l) => l.features.map((f) => translateFeature(f, lang)).join(en ? ', ' : '، ')),
    },
    {
      label: en ? 'Verification & featuring' : 'التوثيق والإبراز',
      values: listings.map((l) => {
        const parts: string[] = [];
        if (featuredIds.includes(l.id)) parts.push(en ? 'Featured' : 'مميز');
        if (l.verifiedAt) parts.push(en ? `Visit verified (${translateVerifiedAt(l.verifiedAt, lang)})` : `موثّق بزيارة (${l.verifiedAt})`);
        else if (l.badge) parts.push(en ? (l.badge === 'مميز' ? 'Featured' : l.badge === 'جديد' ? 'New' : 'Visit verified') : l.badge);
        return parts.length > 0 ? parts.join(' · ') : '—';
      }),
    },
  ];

  const numericRaw = (row: (typeof rows)[number], index: number): number | null => {
    const listing = listings[index];
    if (row.label === (en ? 'Monthly rent' : 'الإيجار الشهري')) return listing.monthlyRent;
    if (row.label === (en ? 'First payment' : 'أول دفعة')) return firstPayment(listing);
    if (row.label === (en ? 'Price per m²' : 'السعر لكل متر')) return Math.round(listing.monthlyRent / Math.max(1, listing.sizeM2));
    if (row.label === (en ? 'Location score' : 'درجة الموقع')) return locationScore(listing);
    if (row.label === (en ? 'Size' : 'المساحة')) return listing.sizeM2;
    return null;
  };

  return (
    <div className="favorites-page">
      <div className="compare-container">
        <div className="compare-head">
          <h1 className="favorites-h1 compare-h1">{en ? 'Compare' : 'قارن'}</h1>
          <div className="compare-head-actions">
            <button type="button" className="results-save-alert-btn" onClick={shareComparison}>
              {en ? 'Share comparison' : 'شارك المقارنة'}
            </button>
            <button type="button" className="offer-reject-btn compare-clear-btn" onClick={onClear}>
              {en ? 'Clear all' : 'مسح الكل'}
            </button>
          </div>
        </div>
        {shareMsg && <p className="compare-share-msg">{shareMsg}</p>}
        <p className="favorites-muted compare-intro">
          {en
            ? `${listings.length} places — the highlighted cell is the best in each row (demo data).`
            : `${listings.length} أماكن — الخلية المميزة هي الأفضل في كل صف (بيانات تجريبية).`}
        </p>

        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col" className="compare-corner">
                  <span className="sr-only">{en ? 'Criterion' : 'المعيار'}</span>
                </th>
                {listings.map((listing) => (
                  <th key={listing.id} scope="col" className="compare-col-head">
                    <span className="compare-photo">
                      <ComparePhoto listing={listing} />
                    </span>
                    <button type="button" className="compare-photo-btn" onClick={() => onOpen(listing)} aria-label={`${en ? 'Open' : 'فتح'} ${titleOf(listing)}`}>
                      <span className="compare-col-title">{titleOf(listing)}</span>
                    </button>
                    <button
                      type="button"
                      className="compare-remove-btn"
                      onClick={() => onRemove(listing.id)}
                      aria-label={en ? `Remove ${titleOf(listing)} from comparison` : `إزالة ${listing.title} من المقارنة`}
                    >
                      {en ? 'Remove' : 'إزالة'}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="compare-row-label">
                    {row.label}
                  </th>
                  {row.values.map((value, i) => {
                    const isBest =
                      row.numeric && row.best !== undefined && numericRaw(row, i) === row.best && listings.length > 1;
                    return (
                      <td key={i} className={isBest ? 'is-best' : ''}>
                        {isBest && <span className="compare-best-tag">{en ? 'Best' : 'الأفضل'}</span>}
                        {value}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" className="favorites-primary-btn compare-back-btn" onClick={onBack}>
          {en ? 'Back to exploring' : 'رجوع للاستكشاف'}
        </button>
      </div>
    </div>
  );
}
