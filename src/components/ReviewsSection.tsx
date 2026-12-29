import { useMemo, useState } from 'react';
import { averageStars, seedReviews, type Review } from '../data/social';
import { isDemoListingId } from '../data/listings';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Props {
  listingId: string;
  canReview: boolean;
}

const REVIEWS_KEY = 'rentiva-reviews';

function loadUserReviews(listingId: string): Review[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const all = Array.isArray(parsed) ? (parsed as Review[]) : [];
    return all.filter((r) => r.listingId === listingId);
  } catch {
    return [];
  }
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const { lang } = useLang();
  return (
    <span className="review-stars" aria-label={lang === 'en' ? `Rated ${value} out of 5` : `تقييم ${value} من 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? 'is-filled' : ''} style={{ fontSize: size }} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

export default function ReviewsSection({ listingId, canReview }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [userStars, setUserStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [userReviews, setUserReviews] = useState<Review[]>(() => loadUserReviews(listingId));

  const reviews = useMemo(
    () => [...userReviews, ...(isDemoListingId(listingId) ? seedReviews(listingId, en ? 'en' : 'ar') : [])],
    [userReviews, listingId, en],
  );
  const average = averageStars(reviews);

  const submit = () => {
    if (userStars === 0) {
      setError(en ? 'Pick a star rating first' : 'اختر عدد النجوم الأول');
      return;
    }
    const review: Review = {
      id: `user-${Date.now()}`,
      listingId,
      name: en ? 'You' : 'أنت',
      stars: userStars,
      text: text.trim() || (en ? 'Good experience with the place and the owner.' : 'تجربة جيدة مع المكان والمالك.'),
      dateLabel: en ? 'Now' : 'الآن',
    };
    try {
      const raw = localStorage.getItem(REVIEWS_KEY);
      const all = raw ? (JSON.parse(raw) as Review[]) : [];
      localStorage.setItem(REVIEWS_KEY, JSON.stringify([review, ...all]));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setUserReviews((prev) => [review, ...prev]);
    setUserStars(0);
    setText('');
    setError('');
  };

  const shownStars = hoverStars || userStars;

  return (
    <section className="detail-section">
      <div className="reviews-head">
        <h2 className="detail-h2 reviews-heading">{t('reviews')}</h2>
        <span className="reviews-average">
          <span className="review-star-glyph" aria-hidden="true">★</span>
          <strong>{average.toFixed(1)}</strong>
          <span className="reviews-average-count">({reviews.length} {en ? 'reviews' : 'تقييم'})</span>
        </span>
      </div>

      {reviews.length === 0 ? (
        <div className="favorites-empty reviews-empty">
          <EmptyState kind="heart" />
          <h2 className="favorites-h2">{en ? 'No reviews yet' : 'لسه مفيش تقييمات'}</h2>
          <p className="favorites-muted">
            {en ? 'Be the first to review this place after a viewing or an offer.' : 'كن أول من يقيّم المكان بعد معاينة أو عرض.'}
          </p>
        </div>
      ) : (
      <div className="reviews-list">
        {reviews.map((review) => (
          <article key={review.id} className="review-card">
            <span className="review-avatar" aria-hidden="true">
              {review.name.charAt(0)}
            </span>
            <div className="review-main">
              <div className="review-top-row">
                <strong>{review.name}</strong>
                <Stars value={review.stars} />
                <span className="review-date">{review.dateLabel}</span>
              </div>
              <p className="review-text">{review.text}</p>
            </div>
          </article>
        ))}
      </div>
      )}

      {canReview ? (
        <div className="review-form">
          <p className="review-form-title">{en ? 'Write your review' : 'اكتب تقييمك عن المكان'}</p>
          <div className="star-picker" role="radiogroup" aria-label={en ? 'Star rating' : 'عدد النجوم'}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`star-picker-btn ${n <= shownStars ? 'is-filled' : ''}`}
                onClick={() => setUserStars(n)}
                onMouseEnter={() => setHoverStars(n)}
                onMouseLeave={() => setHoverStars(0)}
                aria-label={en ? `${n} stars` : `${n} نجوم`}
                aria-pressed={userStars === n}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            className="offer-textarea"
            rows={3}
            placeholder={en ? 'Share your experience with the place and owner…' : 'شاركنا تجربتك مع المكان والمالك…'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={en ? 'Review text' : 'نص التقييم'}
          />
          {error && <p className="login-error">{error}</p>}
          <button type="button" className="review-submit-btn" onClick={submit}>
            {en ? 'Publish review' : 'انشر التقييم'}
          </button>
        </div>
      ) : (
        <p className="reviews-hint">{en ? 'Book a viewing or make an offer first to write a review.' : 'احجز معاينة أو قدّم عرض الأول عشان تكتب تقييم عن المكان.'}</p>
      )}
    </section>
  );
}
