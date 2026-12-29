import { useEffect, useState } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';
import ListingArt from './ListingArt';
import { photosFor } from '../data/defaultPhotos';
import { COMPARE_EVENT, loadCompareIds, toggleCompareId } from '../data/compare';
import { translateFeature, translateVerifiedAt, useLang } from '../data/i18n';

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
  const photoCount = photosFor(listing).length;
  const [photoIndex, setPhotoIndex] = useState(0);
  const stepPhoto = (dir: 1 | -1) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((i) => (photoCount > 0 ? ((i + dir) % photoCount + photoCount) % photoCount : 0));
  };
  // Physical positioning is in CSS ([dir=rtl] swaps left/right px for is-next/is-prev):
  // Arabic: NEXT on LEFT ‹ advances (+1), PREVIOUS on RIGHT › returns (-1)
  // English: NEXT on RIGHT › advances (+1), PREVIOUS on LEFT ‹ returns (-1)
  const isRtl = lang === 'ar';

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
        <ListingArt listing={listing} index={photoIndex} seed={listing.id} />
        {photoCount > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow is-prev"
              onClick={stepPhoto(-1)}
              aria-label={t('previousPhoto')}
            >
              <span aria-hidden="true">{isRtl ? '‹' : '‹'}</span>
            </button>
            <button
              type="button"
              className="carousel-arrow is-next"
              onClick={stepPhoto(1)}
              aria-label={t('nextPhoto')}
            >
              <span aria-hidden="true">{isRtl ? '›' : '›'}</span>
            </button>
          </>
        )}
        {(featured || showOriginalBadge) && (
          <span className="photo-badges">
            {featured && <span className="photo-badge is-amber">{t('featured')}</span>}
            {showOriginalBadge && (
              <span className="photo-badge" title={listing.verifiedAt ? translateVerifiedAt(listing.verifiedAt, lang) : undefined}>{lang === 'en' ? (listing.badge === 'مميز' ? t('featured') : listing.badge === 'جديد' ? t('newBadge') : listing.badge === 'موثّق بزيارة' ? t('verifiedVisit') : listing.badge) : listing.badge}</span>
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
          aria-label={favourite ? t('removeFavorite') : t('addFavorite')}
          aria-pressed={favourite}
        >
          <span className="heart-glyph" aria-hidden="true">♥</span>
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
          aria-label={inCompare ? t('removeCompare') : t('addCompare')}
        >
          {inCompare ? t('inCompare') : t('compare')}
        </button>
        {photoCount > 1 && (
          <div className="carousel-dots" aria-hidden="true">
            {Array.from({ length: photoCount }).map((_, i) => (
              <span key={i} className={`dot ${i === photoIndex % photoCount ? 'is-active' : ''}`} />
            ))}
          </div>
        )}
      </div>
      <div className="listing-meta">
        <div className="listing-title-row">
          <h3 className="listing-title">{lang === 'en' && listing.titleEn ? listing.titleEn : listing.title}</h3>
          <span className="listing-score">★ {listing.score.toFixed(1)}/10</span>
        </div>
        <p className="listing-sub">
          {formatNumber(listing.sizeM2)} {lang === 'en' ? 'm²' : 'م²'} · {listing.features[0] ? translateFeature(listing.features[0], lang) : (lang === 'en' ? 'Not specified' : 'غير محدد')} · {t('qualityScore')} {quality}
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
