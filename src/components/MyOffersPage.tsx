import type { DemoUser } from '../data/listings';
import { formatNumber } from '../data/listings';
import { STATUS_LABELS, type Offer } from '../data/offers';
import EmptyState from './EmptyState';

interface Props {
  user: DemoUser | null;
  offers: Offer[];
  onAcceptCounter: (id: string) => void;
  onRejectCounter: (id: string) => void;
  onOpenContract: (offer: Offer) => void;
  onChat: (offer: Offer) => void;
  onPayCommission: (offer: Offer) => void;
  paidOfferIds: string[];
  onLoginClick: () => void;
  onExplore: () => void;
}

export default function MyOffersPage({
  user,
  offers,
  onAcceptCounter,
  onRejectCounter,
  onOpenContract,
  onChat,
  onPayCommission,
  paidOfferIds,
  onLoginClick,
  onExplore,
}: Props) {
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">عروضي</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف عروضك</h2>
            <p className="favorites-muted">
              كل العروض اللي هتقدمها على الأماكن هتلاقيها هنا وحالتها أول بأول.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        ) : offers.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">لسه ما قدمتش عروض</h2>
            <p className="favorites-muted">
              افتح أي مكان وقدم عرض سعر، ورد المالك هيجيلك هنا على طول.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              استكشف الأماكن
            </button>
          </div>
        ) : (
          <div className="offers-list">
            {offers.map((offer) => (
              <article key={offer.id} className={`offer-card offer-status-${offer.status}`}>
                <div className="offer-card-main">
                  <p className="offer-card-title">{offer.listingTitle}</p>
                  <p className="offer-card-line">
                    عرضي: <strong>{formatNumber(offer.amount)} ج / شهر</strong>
                    <span className="offer-card-rent"> (الإيجار المعلن {formatNumber(offer.rent)} ج)</span>
                  </p>
                  {offer.status === 'counter' && offer.counterAmount && (
                    <p className="offer-card-counter">
                      المالك رد بعرض مضاد <strong>{formatNumber(offer.counterAmount)} ج</strong>
                    </p>
                  )}
                  {offer.message && <p className="offer-card-message">«{offer.message}»</p>}
                </div>

                <div className="offer-card-side">
                  <span className={`offer-status-chip is-${offer.status}`}>{STATUS_LABELS[offer.status]}</span>

                  {offer.status === 'counter' && (
                    <div className="offer-counter-actions">
                      <button
                        type="button"
                        className="offer-accept-btn"
                        onClick={() => onAcceptCounter(offer.id)}
                      >
                        قبول
                      </button>
                      <button
                        type="button"
                        className="offer-reject-btn"
                        onClick={() => onRejectCounter(offer.id)}
                      >
                        رفض
                      </button>
                    </div>
                  )}

                  {(offer.status === 'preliminary' || offer.status === 'accepted') && (
                    <button type="button" className="offer-contract-btn" onClick={() => onChat(offer)}>
                      راسل المالك
                    </button>
                  )}

                  {offer.status === 'accepted' && (
                    <>
                      {!paidOfferIds.includes(offer.id) && (
                        <button
                          type="button"
                          className="offer-accept-btn"
                          onClick={() => onPayCommission(offer)}
                        >
                          ادفع العمولة
                        </button>
                      )}
                      <button
                        type="button"
                        className="offer-contract-btn"
                        onClick={() => onOpenContract(offer)}
                      >
                        عقد نموذجي
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
