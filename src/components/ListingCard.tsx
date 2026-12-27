import { useEffect, useState } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';
import SceneArt from './SceneArt';
import { COMPARE_EVENT, loadCompareIds, toggleCompareId } from '../data/compare';
import { translateFeature, useLang } from '../data/i18n';

interface Props {
  listing: Listing;
  favourite: boolean;
  onToggleFavourite: (id: string) => void;
  onOpen?: (listing: Listing) => void;
}

function isFeaturedListing(id: string): boolean {
  try {
    const raw = localStorage.getItem('rentiva-featured');
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, string>;
    const expiry = map[id];
    return expiry ? Date.parse(expiry) > Date.now() : false;
  } catch {
    return false;
  }
}

export default function ListingCard({ listing, favourite, onToggleFavourite, onOpen }: Props) {
  const { t, lang } = useLang();
  const quality = Math.round(listing.score * 10);
  const featured = isFeaturedListing(listing.id);
  const showOriginalBadge = listing.badge && !(featured && listing.badge === 'مميز');
  const [inCompare, setInCompare] = useState(() => loadCompareIds().includes(listing.id));

  useEffect(() => {
    const sync = () => setInCompare(loadCompareIds().includes(listing.id));
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, [listing.id]);
  return (
    <article
      className={`listing-card ${onOpen ? 'is-clickable' : ''}`}
      onClick={onOpen ? () => onOpen(listing) : undefined}
    >
      <div className="listing-photo">
        <SceneArt kind={listing.type === 'shop' ? 'shop' : 'garage'} seed={listing.id} />
        {(featured || showOriginalBadge) && (
          <span className="photo-badges">
            {featured && <span className="photo-badge is-amber">{t('featured')}</span>}
            {showOriginalBadge && (
              <span className="photo-badge" title={listing.verifiedAt ?? undefined}>{lang === 'en' ? (listing.badge === 'مميز' ? t('featured') : listing.badge === 'جديد' ? t('newBadge') : listing.badge === 'موثّق بزيارة' ? t('verifiedVisit') : listing.badge) : listing.badge}</span>
            )}
          </span>
        )}
        <button
          type="button"
          className={`heart-btn ${favourite ? 'is-favourite' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(listing.id);
          }}
          aria-label={favourite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          aria-pressed={favourite}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path
              d="M12 20.7C6.4 16.9 3 13.6 3 9.8 3 6.9 5.2 4.8 8 4.8c1.7 0 3.2.9 4 2.2.8-1.3 2.3-2.2 4-2.2 2.8 0 5 2.1 5 5 0 3.8-3.4 7.1-9 10.9Z"
              fill={favourite ? '#E31C5F' : 'rgba(0,0,0,0.35)'}
              stroke="#FFFFFF"
              strokeWidth="1.6"
            />
          </svg>
        </button>
        <button
          type="button"
          className={`compare-toggle-btn ${inCompare ? 'is-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            const result = toggleCompareId(listing.id);
            if (result.result === 'full') window.dispatchEvent(new Event('rentiva-compare-full'));
          }}
          aria-pressed={inCompare}
          aria-label={inCompare ? 'إزالة من المقارنة' : 'إضافة للمقارنة'}
        >
          {inCompare ? (lang === 'en' ? 'In compare' : 'في المقارنة') : t('compare')}
        </button>
        <div className="carousel-dots" aria-hidden="true">
          <span className="dot" />
          <span className="dot is-active" />
          <span className="dot" />
        </div>
      </div>
      <div className="listing-meta">
        <div className="listing-title-row">
          <h3 className="listing-title">{lang === 'en' && listing.titleEn ? listing.titleEn : listing.title}</h3>
          <span className="listing-score">★ {listing.score.toFixed(1)}/10</span>
        </div>
        <p className="listing-sub">
          {formatNumber(listing.sizeM2)} {lang === 'en' ? 'm²' : 'م²'} · {translateFeature(listing.features[0], lang)} · {t('qualityScore')} {quality}
        </p>
        <p className="listing-price">
          <strong>{lang === 'en' ? `EGP ${formatNumber(listing.monthlyRent)}` : `${formatNumber(listing.monthlyRent)} ج`}</strong>
          <span className="price-period"> {t('perMonth')}</span>
          <span className="first-payment"> · {t('firstPayment')} {lang === 'en' ? `EGP ${formatNumber(firstPayment(listing))}` : `${formatNumber(firstPayment(listing))} ج`}</span>
        </p>
      </div>
    </article>
  );
}
