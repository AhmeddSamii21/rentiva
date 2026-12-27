import { useState } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';
import { locationScore } from '../data/searchFilters';
import SceneArt from './SceneArt';
import { shareOrCopy } from '../data/share';

interface BarProps {
  count: number;
  onOpen: () => void;
  onClear: () => void;
}

export function CompareBar({ count, onOpen, onClear }: BarProps) {
  if (count === 0) return null;
  return (
    <div className="compare-bar" role="region" aria-label="شريط المقارنة">
      <span className="compare-bar-text">مقارنة ({count} من 3)</span>
      <button type="button" className="compare-bar-open" onClick={onOpen} disabled={count < 2}>
        قارن دلوقتي
      </button>
      <button type="button" className="compare-bar-clear" onClick={onClear} aria-label="مسح المقارنة">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </div>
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
  const [shareMsg, setShareMsg] = useState('');

  const shareComparison = async () => {
    const text = `مقارنة أماكن على رينتيفا:\n${listings
      .map((l) => `• ${l.title} — ${formatNumber(l.monthlyRent)} ج/شهر (${l.area}، ${l.city})`)
      .join('\n')}`;
    const result = await shareOrCopy('مقارنة رينتيفا', text);
    const msg = result === 'copied' ? 'اتنسخت المقارنة' : result === 'shared' ? 'اتشاركت المقارنة' : 'تعذرت المشاركة';
    setShareMsg(msg);
    notify(msg);
  };

  if (listings.length === 0) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">قارن</h1>
          <p className="favorites-muted">لسه ما اخترت أماكن للمقارنة. دوس «قارن» على أي مكان وهتلاقيه هنا.</p>
          <button type="button" className="favorites-primary-btn" onClick={onBack}>
            استكشف الأماكن
          </button>
        </div>
      </div>
    );
  }

  const bestLow = (values: number[]) => Math.min(...values);
  const bestHigh = (values: number[]) => Math.max(...values);

  const rows: {
    label: string;
    values: (string | number)[];
    best?: number;
    numeric?: boolean;
  }[] = [
    {
      label: 'الإيجار الشهري',
      values: listings.map((l) => `${formatNumber(l.monthlyRent)} ج`),
      best: bestLow(listings.map((l) => l.monthlyRent)),
      numeric: true,
    },
    {
      label: 'أول دفعة',
      values: listings.map((l) => `${formatNumber(firstPayment(l))} ج`),
      best: bestLow(listings.map((l) => firstPayment(l))),
      numeric: true,
    },
    {
      label: 'المنطقة',
      values: listings.map((l) => `${l.area}، ${l.city}`),
    },
    {
      label: 'السعر لكل متر',
      values: listings.map((l) => `${formatNumber(Math.round(l.monthlyRent / Math.max(1, l.sizeM2)))} ج/م²`),
      best: bestLow(listings.map((l) => Math.round(l.monthlyRent / Math.max(1, l.sizeM2)))),
      numeric: true,
    },
    {
      label: 'درجة الموقع',
      values: listings.map((l) => `${locationScore(l)}/100`),
      best: bestHigh(listings.map((l) => locationScore(l))),
      numeric: true,
    },
    {
      label: 'المساحة',
      values: listings.map((l) => `${formatNumber(l.sizeM2)} م²`),
      best: bestHigh(listings.map((l) => l.sizeM2)),
      numeric: true,
    },
    {
      label: 'النوع والنشاط',
      values: listings.map((l) => `${l.type === 'shop' ? 'محل' : 'جراج'} · ${l.activity}`),
    },
    {
      label: 'التأمين',
      values: listings.map((l) => `${l.depositMonths} × شهر`),
    },
    {
      label: 'العمولة',
      values: listings.map((l) => `${formatNumber(l.commission)} ج`),
    },
    {
      label: 'المواصفات',
      values: listings.map((l) => l.features.join('، ')),
    },
    {
      label: 'التوثيق والإبراز',
      values: listings.map((l) => {
        const parts: string[] = [];
        if (featuredIds.includes(l.id)) parts.push('مميز');
        if (l.verifiedAt) parts.push(`موثّق بزيارة (${l.verifiedAt})`);
        else if (l.badge) parts.push(l.badge);
        return parts.length > 0 ? parts.join(' · ') : '—';
      }),
    },
  ];

  const numericRaw = (row: (typeof rows)[number], index: number): number | null => {
    const listing = listings[index];
    if (row.label === 'الإيجار الشهري') return listing.monthlyRent;
    if (row.label === 'أول دفعة') return firstPayment(listing);
    if (row.label === 'السعر لكل متر') return Math.round(listing.monthlyRent / Math.max(1, listing.sizeM2));
    if (row.label === 'درجة الموقع') return locationScore(listing);
    if (row.label === 'المساحة') return listing.sizeM2;
    return null;
  };

  return (
    <div className="favorites-page">
      <div className="compare-container">
        <div className="compare-head">
          <h1 className="favorites-h1 compare-h1">قارن</h1>
          <div className="compare-head-actions">
            <button type="button" className="results-save-alert-btn" onClick={shareComparison}>
              شارك المقارنة
            </button>
            <button type="button" className="offer-reject-btn compare-clear-btn" onClick={onClear}>
              مسح الكل
            </button>
          </div>
        </div>
        {shareMsg && <p className="compare-share-msg">{shareMsg}</p>}
        <p className="favorites-muted compare-intro">
          {listings.length} أماكن — الخلية المميزة هي الأفضل في كل صف (بيانات تجريبية).
        </p>

        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col" className="compare-corner">
                  <span className="sr-only">المعيار</span>
                </th>
                {listings.map((listing) => (
                  <th key={listing.id} scope="col" className="compare-col-head">
                    <button type="button" className="compare-photo-btn" onClick={() => onOpen(listing)} aria-label={`فتح ${listing.title}`}>
                      <span className="compare-photo">
                        <SceneArt kind={listing.type === 'shop' ? 'shop' : 'garage'} seed={listing.id} />
                      </span>
                      <span className="compare-col-title">{listing.title}</span>
                    </button>
                    <button
                      type="button"
                      className="compare-remove-btn"
                      onClick={() => onRemove(listing.id)}
                      aria-label={`إزالة ${listing.title} من المقارنة`}
                    >
                      إزالة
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
                        {isBest && <span className="compare-best-tag">الأفضل</span>}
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
          رجوع للاستكشاف
        </button>
      </div>
    </div>
  );
}
