import { useMemo, useState, type FormEvent } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';
import { useLang } from '../data/i18n';

const TIME_SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00'];
const BOOKINGS_KEY = 'rentiva-bookings';
const SLOTS_KEY = 'rentiva-booked-slots';
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface BookingRecord {
  listingId: string;
  date: string;
  time: string;
  firstPayment: number;
  createdAt: string;
}

interface BookedSlot {
  listingId: string;
  date: string;
  time: string;
}

interface Props {
  listing: Listing;
  onBooked: (message: string) => void;
  onMakeOffer?: () => void;
}

function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function hashOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) * (i + 2);
  return n;
}

function loadBookedSlots(): BookedSlot[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as BookedSlot[]) : [];
  } catch {
    return [];
  }
}

export default function BookingCard({ listing, onBooked, onMakeOffer }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>(loadBookedSlots);

  const deposit = listing.depositMonths * listing.monthlyRent;
  const total = firstPayment(listing);
  const seed = hashOf(listing.id);

  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = toIso(d);
      const unavailable = (seed + i * 3 + d.getDate()) % 4 === 0;
      return { iso, dayNum: d.getDate(), weekday: (lang === 'en' ? WEEKDAYS_EN : WEEKDAYS)[d.getDay()], unavailable };
    });
  }, [seed, lang]);

  const slotUnavailable = (iso: string, slot: string, index: number) => {
    if (bookedSlots.some((s) => s.listingId === listing.id && s.date === iso && s.time === slot)) return true;
    const dayNum = Number(iso.slice(-2));
    return (seed + dayNum + index * 2) % 3 === 0;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError(t('pickDayFirst'));
      return;
    }
    if (!time) {
      setError(t('pickTimeFirst'));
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
    const slot: BookedSlot = { listingId: listing.id, date, time };
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      const existing = raw ? (JSON.parse(raw) as BookingRecord[]) : [];
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...existing, record]));
      const nextSlots = [...bookedSlots, slot];
      localStorage.setItem(SLOTS_KEY, JSON.stringify(nextSlots));
      setBookedSlots(nextSlots);
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setBooking(record);
    onBooked(t('bookedMsg'));
  };

  const cancel = () => {
    setBooking(null);
    setDate('');
    setTime('');
    setError('');
  };

  return (
    <aside className="booking-card" id="booking-card">
      <p className="booking-price">
        <strong>{en ? `EGP ${formatNumber(listing.monthlyRent)}` : `${formatNumber(listing.monthlyRent)} ج`}</strong>
        <span className="booking-price-period"> {t('perMonth')}</span>
      </p>

      {booking ? (
        <div className="booking-success">
          <span className="booking-success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 12.5l5 5L20 6.5" />
            </svg>
          </span>
          <p className="booking-success-title">{t('bookedMsg')}</p>
          <p className="booking-success-sub">
            {en ? `Viewing day: ${booking.date} · at ${booking.time}` : `يوم المعاينة: ${booking.date} · الميعاد: ${booking.time}`}
          </p>
          <button type="button" className="booking-cancel" onClick={cancel}>
            {t('cancelBooking')}
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <p className="booking-cell-label booking-calendar-label">{en ? 'Viewing day — available days in the next two weeks' : 'يوم المعاينة — الأيام المتاحة في أسبوعين'}</p>
          <div className="booking-calendar" role="group" aria-label={en ? 'Available viewing days' : 'أيام المعاينة المتاحة'}>
            {days.map((day) => (
              <button
                key={day.iso}
                type="button"
                className={`booking-day ${date === day.iso ? 'is-selected' : ''}`}
                disabled={day.unavailable}
                onClick={() => {
                  setDate(day.iso);
                  setTime('');
                }}
                aria-pressed={date === day.iso}
                aria-label={`${day.weekday} ${day.dayNum} ${day.unavailable ? (en ? '— Unavailable' : '— غير متاح') : ''}`}
              >
                <span className="booking-day-weekday">{day.weekday}</span>
                <strong>{day.dayNum}</strong>
              </button>
            ))}
          </div>

          {date && (
            <>
              <p className="booking-cell-label booking-calendar-label">{t('viewingTime')}</p>
              <div className="booking-slots" role="group" aria-label={en ? 'Viewing times' : 'مواعيد المعاينة'}>
                {TIME_SLOTS.map((slot, index) => {
                  const unavailable = slotUnavailable(date, slot, index);
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`booking-slot ${time === slot ? 'is-selected' : ''}`}
                      disabled={unavailable}
                      onClick={() => setTime(slot)}
                      aria-pressed={time === slot}
                    >
                      {en ? `${Number(slot.slice(0, 2)) % 12 === 0 ? 12 : Number(slot.slice(0, 2)) % 12}:${slot.slice(3)} ${Number(slot.slice(0, 2)) >= 12 ? 'PM' : 'AM'}` : slot}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {error && <p className="booking-error">{error}</p>}
          <button type="submit" className="booking-btn">
            {t('bookViewing')}
          </button>
        </form>
      )}

      {onMakeOffer && (
        <button type="button" className="offer-btn" onClick={onMakeOffer}>
          {t('makeOffer')}
        </button>
      )}

      <div className="booking-breakdown">
        <div className="booking-line">
          <span>{t('monthlyRent')}</span>
          <span>{en ? `EGP ${formatNumber(listing.monthlyRent)}` : `${formatNumber(listing.monthlyRent)} ج`}</span>
        </div>
        <div className="booking-line">
          <span>{t('deposit')} ({listing.depositMonths} × {en ? 'months' : 'شهر'})</span>
          <span>{en ? `EGP ${formatNumber(deposit)}` : `${formatNumber(deposit)} ج`}</span>
        </div>
        <div className="booking-line">
          <span>{t('commission')}</span>
          <span>{en ? `EGP ${formatNumber(listing.commission)}` : `${formatNumber(listing.commission)} ج`}</span>
        </div>
        <div className="booking-total">
          <span>{t('firstPayment')}</span>
          <span>{en ? `EGP ${formatNumber(total)}` : `${formatNumber(total)} ج`}</span>
        </div>
      </div>
    </aside>
  );
}
