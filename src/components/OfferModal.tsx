import { useEffect, useState, type FormEvent } from 'react';
import { formatNumber, type Listing } from '../data/listings';
import { useLang } from '../data/i18n';

interface Props {
  open: boolean;
  listing: Listing;
  onClose: () => void;
  onSend: (amount: number, message: string) => void;
}

function discounted(rent: number, pct: number): number {
  return Math.round((rent * (100 - pct)) / 100 / 10) * 10;
}

export default function OfferModal({ open, listing, onClose, onSend }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [amountRaw, setAmountRaw] = useState(String(listing.monthlyRent));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setAmountRaw(String(listing.monthlyRent));
      setMessage('');
      setError('');
    }
  }, [open, listing.monthlyRent]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(amountRaw.replace(/,/g, '').trim());
    if (!Number.isFinite(amount) || amount <= 0) {
      setError(en ? 'Enter a valid offer amount first' : 'اكتب قيمة عرض صحيحة الأول');
      return;
    }
    setError('');
    onSend(Math.round(amount), message.trim());
  };

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal offer-modal"
        role="dialog"
        aria-modal="true"
        aria-label={en ? 'Make your offer' : 'قدّم عرضك'}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="login-title offer-title">{en ? 'Make your offer' : 'قدّم عرضك'}</h2>
        <p className="offer-listing-title">{en && listing.titleEn ? listing.titleEn : listing.title}</p>
        <p className="offer-current-rent">
          {en ? <>Current rent: <strong>EGP {formatNumber(listing.monthlyRent)} / month</strong></> : <>الإيجار الحالي: <strong>{formatNumber(listing.monthlyRent)} ج / شهر</strong></>}
        </p>

        <form onSubmit={submit} noValidate>
          <label className="login-field">
            <span className="login-field-label">{en ? 'Your monthly offer (EGP)' : 'عرضك الشهري (جنيه)'}</span>
            <input
              type="text"
              inputMode="numeric"
              className="login-input"
              value={amountRaw}
              onChange={(e) => setAmountRaw(e.target.value)}
              aria-label={en ? 'Your monthly offer in EGP' : 'عرضك الشهري بالجنيه'}
            />
          </label>

          <div className="offer-chips-row">
            {[5, 10, 15].map((pct) => (
              <button
                key={pct}
                type="button"
                className="offer-quick-chip"
                onClick={() => setAmountRaw(String(discounted(listing.monthlyRent, pct)))}
              >
                -{pct}% · {en ? `EGP ${formatNumber(discounted(listing.monthlyRent, pct))}` : `${formatNumber(discounted(listing.monthlyRent, pct))} ج`}
              </button>
            ))}
          </div>

          <label className="offer-message-field">
            <span className="login-field-label">{en ? 'Message to the owner (optional)' : 'رسالة للمالك (اختياري)'}</span>
            <textarea
              className="offer-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder={en ? 'Add any details about your offer…' : 'اكتب أي تفاصيل إضافية عن عرضك…'}
              aria-label={en ? 'Message to the owner' : 'رسالة للمالك'}
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <p className="offer-note">{en ? 'Your number will not be shown to the owner — all negotiation stays inside Rentiva' : 'رقمك مش هيظهر للمالك، التفاوض كله جوه رينتيفا'}</p>

          <button type="submit" className="login-continue-btn">
            {en ? 'Send offer' : 'ابعت العرض'}
          </button>
        </form>
      </div>
    </div>
  );
}
