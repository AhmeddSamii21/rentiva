import type { DemoUser } from '../data/listings';
import { formatNumber } from '../data/listings';
import { STATUS_LABELS, type Offer } from '../data/offers';

const STATUS_EN: Record<Offer['status'], string> = {
  pending: 'Pending',
  preliminary: 'Preliminary approval',
  counter: 'Counter offer',
  rejected: 'Rejected',
  accepted: 'Accepted',
};
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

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
  const { t, lang } = useLang();
  const en = lang === 'en';
  const statusLabel = (s: Offer['status']) => en ? STATUS_EN[s] : STATUS_LABELS[s];
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">{t('myOffers')}</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'Log in to see your offers' : 'سجّل دخولك عشان تشوف عروضك'}</h2>
            <p className="favorites-muted">{en ? 'All offers you send will be here with live statuses.' : 'كل العروض اللي هتقدمها على الأماكن هتلاقيها هنا وحالتها أول بأول.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {t('login')}
            </button>
          </div>
        ) : offers.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'No offers yet' : 'لسه ما قدمتش عروض'}</h2>
            <p className="favorites-muted">{en ? 'Open any place and make an offer — the owner reply will land here.' : 'افتح أي مكان وقدم عرض سعر، ورد المالك هيجيلك هنا على طول.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              {en ? 'Explore places' : 'استكشف الأماكن'}
            </button>
          </div>
        ) : (
          <div className="offers-list">
            {offers.map((offer) => (
              <article key={offer.id} className={`offer-card offer-status-${offer.status}`}>
                <div className="offer-card-main">
                  <p className="offer-card-title">{offer.listingTitle}</p>
                  <p className="offer-card-line">
                    {en ? <>My offer: <strong>EGP {formatNumber(offer.amount)} / month</strong></> : <>عرضي: <strong>{formatNumber(offer.amount)} ج / شهر</strong></>}
                    <span className="offer-card-rent"> {en ? `(Listed rent EGP ${formatNumber(offer.rent)})` : `(الإيجار المعلن ${formatNumber(offer.rent)} ج)`}</span>
                  </p>
                  {offer.status === 'counter' && offer.counterAmount && (
                    <p className="offer-card-counter">
                      {en ? <>Owner countered at <strong>EGP {formatNumber(offer.counterAmount)}</strong></> : <>المالك رد بعرض مضاد <strong>{formatNumber(offer.counterAmount)} ج</strong></>}
                    </p>
                  )}
                  {offer.message && <p className="offer-card-message">«{offer.message}»</p>}
                </div>

                <div className="offer-card-side">
                  <span className={`offer-status-chip is-${offer.status}`}>{statusLabel(offer.status)}</span>

                  {offer.status === 'counter' && (
                    <div className="offer-counter-actions">
                      <button
                        type="button"
                        className="offer-accept-btn"
                        onClick={() => onAcceptCounter(offer.id)}
                      >
                        {en ? 'Accept' : 'قبول'}
                      </button>
                      <button
                        type="button"
                        className="offer-reject-btn"
                        onClick={() => onRejectCounter(offer.id)}
                      >
                        {en ? 'Reject' : 'رفض'}
                      </button>
                    </div>
                  )}

                  {(offer.status === 'preliminary' || offer.status === 'accepted') && (
                    <button type="button" className="offer-contract-btn" onClick={() => onChat(offer)}>
                      {en ? 'Message owner' : 'راسل المالك'}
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
                          {en ? 'Pay commission' : 'ادفع العمولة'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="offer-contract-btn"
                        onClick={() => onOpenContract(offer)}
                      >
                        {t('sampleContract')}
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
