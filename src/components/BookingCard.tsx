import { useState, type FormEvent } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';

const TIME_SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00'];
const BOOKINGS_KEY = 'rentiva-bookings';

interface BookingRecord {
  listingId: string;
  date: string;
  time: string;
  firstPayment: number;
  createdAt: string;
}

interface Props {
  listing: Listing;
  onBooked: (message: string) => void;
  onMakeOffer?: () => void;
}

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function BookingCard({ listing, onBooked, onMakeOffer }: Props) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState(TIME_SLOTS[1]);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingRecord | null>(null);

  const deposit = listing.depositMonths * listing.monthlyRent;
  const total = firstPayment(listing);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError('اختر يوم المعاينة الأول');
      return;
    }
    setError('');
    const record: BookingRecord = {
      listingId: listing.id,
      date,
      time,
      firstPayment: total,
      createdAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      const existing = raw ? (JSON.parse(raw) as BookingRecord[]) : [];
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...existing, record]));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setBooking(record);
    onBooked('اتحجزت معاينتك');
  };

  const cancel = () => {
    setBooking(null);
    setDate('');
    setError('');
  };

  return (
    <aside className="booking-card" id="booking-card">
      <p className="booking-price">
        <strong>{formatNumber(listing.monthlyRent)} ج</strong>
        <span className="booking-price-period"> / شهر</span>
      </p>

      {booking ? (
        <div className="booking-success">
          <span className="booking-success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 12.5l5 5L20 6.5" />
            </svg>
          </span>
          <p className="booking-success-title">اتحجزت معاينتك</p>
          <p className="booking-success-sub">
            يوم المعاينة: {booking.date} · الميعاد: {booking.time}
          </p>
          <button type="button" className="booking-cancel" onClick={cancel}>
            إلغاء الحجز
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="booking-box">
            <label className="booking-cell">
              <span className="booking-cell-label">يوم المعاينة</span>
              <input
                type="date"
                lang="ar-EG"
                className="booking-input"
                value={date}
                min={todayIso()}
                onChange={(e) => setDate(e.target.value)}
                aria-label="يوم المعاينة"
              />
            </label>
            <label className="booking-cell">
              <span className="booking-cell-label">الميعاد</span>
              <select
                className="booking-input"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                aria-label="ميعاد المعاينة"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error && <p className="booking-error">{error}</p>}
          <button type="submit" className="booking-btn">
            احجز معاينة
          </button>
        </form>
      )}

      {onMakeOffer && (
        <button type="button" className="offer-btn" onClick={onMakeOffer}>
          قدّم عرض سعر
        </button>
      )}

      <div className="booking-breakdown">
        <div className="booking-line">
          <span>الإيجار الشهري</span>
          <span>{formatNumber(listing.monthlyRent)} ج</span>
        </div>
        <div className="booking-line">
          <span>التأمين ({listing.depositMonths} × شهر)</span>
          <span>{formatNumber(deposit)} ج</span>
        </div>
        <div className="booking-line">
          <span>العمولة</span>
          <span>{formatNumber(listing.commission)} ج</span>
        </div>
        <div className="booking-total">
          <span>أول دفعة</span>
          <span>{formatNumber(total)} ج</span>
        </div>
      </div>
    </aside>
  );
}
