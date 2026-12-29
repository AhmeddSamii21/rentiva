import { useEffect, useState, type FormEvent } from 'react';
import { formatNumber, LISTINGS, type DemoUser, type Listing, type MyListing } from '../data/listings';
import ListingArt from './ListingArt';
import EmptyState from './EmptyState';
import OwnerAnalytics from './OwnerAnalytics';
import { placeNameFor, useLang } from '../data/i18n';

const MAINT_EN: Record<string, string> = { 'سباكة': 'Plumbing', 'كهرباء': 'Electrical', 'تكييف': 'AC', 'أخرى': 'Other', 'جديد': 'New' };
import type { PaymentRecord } from '../data/money';

interface ViewingRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  visitorName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

interface IncomingOffer {
  id: string;
  listingId: string;
  listingTitle: string;
  fromName: string;
  amount: number;
  currentRent: number;
  completeness?: number;
  status: 'pending' | 'accepted' | 'rejected';
}

interface RentPayment {
  id: string;
  dateLabel: string;
  amount: number;
  note: string;
}

interface MaintenanceRequest {
  id: string;
  type: string;
  description: string;
  status: string;
}

const REQUESTS_KEY = 'rentiva-viewing-requests';
const INCOMING_KEY = 'rentiva-incoming-offers';
const PAYMENTS_KEY = 'rentiva-rent-payments';
const MAINTENANCE_KEY = 'rentiva-maintenance';
const REMINDERS_KEY = 'rentiva-reminders';

function loadStored<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function hashOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) * (i + 1);
  return n;
}

function demoViews(listingId: string): number {
  return 140 + (hashOf(listingId) % 860);
}

function nextDueDate(): Date {
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), 5);
  if (now.getTime() > due.getTime()) due.setMonth(due.getMonth() + 1);
  return due;
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

interface Props {
  user: DemoUser | null;
  myListings: MyListing[];
  rentalListing: Listing;
  verified: boolean;
  onChat: (listingId: string, listingTitle: string, counterpartName: string) => void;
  platformPayments: PaymentRecord[];
  featuredMap: Record<string, string>;
  onBoost: (listing: MyListing) => void;
  onNotifyViewing: (request: ViewingRequest) => void;
  onToggleMyListing: (id: string) => void;
  onAddListing: () => void;
  onLoginClick: () => void;
}

export default function OwnerDashboard({
  user,
  myListings,
  rentalListing,
  verified,
  onChat,
  platformPayments,
  featuredMap,
  onBoost,
  onNotifyViewing,
  onToggleMyListing,
  onAddListing,
  onLoginClick,
}: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const seedListing = myListings[0] ?? LISTINGS[0];
  const titleFor = (id: string | undefined, fallback: string) => {
    if (!en || !id) return fallback;
    const found = LISTINGS.find((l) => l.id === id) ?? myListings.find((l) => l.id === id);
    return found?.titleEn ?? fallback;
  };

  const [viewingRequests, setViewingRequests] = useState<ViewingRequest[]>(() =>
    loadStored<ViewingRequest>(REQUESTS_KEY, [
      {
        id: 'vr1',
        listingId: seedListing.id,
        listingTitle: seedListing.title,
        visitorName: 'محمود علي',
        date: '2026-12-28',
        time: '12:00',
        status: 'pending',
      },
      {
        id: 'vr2',
        listingId: seedListing.id,
        listingTitle: seedListing.title,
        visitorName: 'نورهان سامي',
        date: '2026-12-29',
        time: '16:00',
        status: 'pending',
      },
    ]),
  );

  const [incomingOffers, setIncomingOffers] = useState<IncomingOffer[]>(() =>
    loadStored<IncomingOffer>(INCOMING_KEY, [
      {
        id: 'io1',
        listingId: seedListing.id,
        listingTitle: seedListing.title,
        fromName: 'كريم وليد',
        amount: Math.round((seedListing.monthlyRent * 0.85) / 10) * 10,
        currentRent: seedListing.monthlyRent,
        completeness: 85,
        status: 'pending',
      },
      {
        id: 'io2',
        listingId: seedListing.id,
        listingTitle: seedListing.title,
        fromName: 'ياسمين طارق',
        amount: Math.round((seedListing.monthlyRent * 0.95) / 10) * 10,
        currentRent: seedListing.monthlyRent,
        completeness: 60,
        status: 'pending',
      },
    ]),
  );

  const [payments, setPayments] = useState<RentPayment[]>(() => loadStored<RentPayment>(PAYMENTS_KEY, []));
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>(() =>
    loadStored<MaintenanceRequest>(MAINTENANCE_KEY, []),
  );
  const [remindersOn, setRemindersOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(REMINDERS_KEY) !== 'off';
    } catch {
      return true;
    }
  });

  const [maintType, setMaintType] = useState('سباكة');
  const [maintDescription, setMaintDescription] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(viewingRequests));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [viewingRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(INCOMING_KEY, JSON.stringify(incomingOffers));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [incomingOffers]);

  useEffect(() => {
    try {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [payments]);

  useEffect(() => {
    try {
      localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(maintenance));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [maintenance]);

  const toggleReminders = () => {
    setRemindersOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(REMINDERS_KEY, next ? 'on' : 'off');
      } catch {
        /* التخزين المحلي غير متاح */
      }
      return next;
    });
  };

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'Owner dashboard' : 'لوحة المالك'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="key" />
            <h2 className="favorites-h2">{en ? 'Log in to see the owner dashboard' : 'سجّل دخولك عشان تشوف لوحة المالك'}</h2>
            <p className="favorites-muted">
              {en ? 'From here you can publish your place and track viewings, offers and rent management in one place.' : 'من هنا تقدر تنشر مكانك وتتابع المعاينات والعروض وإدارة الإيجار في مكان واحد.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalViews = myListings.reduce((sum, l) => sum + demoViews(l.id), 0);
  const publishedCount = myListings.filter((l) => l.status === 'published').length;
  const pausedCount = myListings.length - publishedCount;
  const dueDate = nextDueDate();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const daysRemaining = Math.max(0, Math.ceil((dueDate.getTime() - todayStart.getTime()) / 86400000));

  const recordPayment = () => {
    const payment: RentPayment = {
      id: `${Date.now()}`,
      dateLabel: formatDate(new Date()),
      amount: rentalListing.monthlyRent,
      note: en ? `Rent for ${rentalListing.title}` : `إيجار ${rentalListing.title}`,
    };
    setPayments((prev) => [payment, ...prev]);
  };

  const submitMaintenance = (e: FormEvent) => {
    e.preventDefault();
    const description = maintDescription.trim();
    if (!description) return;
    setMaintenance((prev) => [
      { id: `${Date.now()}`, type: maintType, description, status: 'جديد' },
      ...prev,
    ]);
    setMaintDescription('');
  };

  return (
    <div className="favorites-page">
      <div className="dashboard-container">
        <h1 className="favorites-h1 dashboard-h1">{en ? 'Owner dashboard' : 'لوحة المالك'}</h1>
        <p className="dashboard-demo-note">{en ? 'View and request numbers shown are demo-only, for illustration.' : 'أرقام المشاهدات والطلبات المعروضة تجريبية للتوضيح.'}</p>

        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'My listings' : 'إعلاناتي'}</span>
            <span className="dashboard-stat-value">{publishedCount}</span>
            <span className="dashboard-stat-sub">
              {en ? `${publishedCount} published · ${pausedCount} paused` : `${publishedCount} منشور · ${pausedCount} موقوف`}
            </span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Demo views' : 'مشاهدات تجريبية'}</span>
            <span className="dashboard-stat-value">{formatNumber(totalViews)}</span>
            <span className="dashboard-stat-sub">{en ? 'Demo number, illustration only' : 'رقم تجريبي للتوضيح فقط'}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Viewing requests' : 'طلبات معاينة'}</span>
            <span className="dashboard-stat-value">{viewingRequests.length}</span>
            <span className="dashboard-stat-sub">{en ? 'Requests arriving on your places' : 'طلبات واردة على أماكنك'}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Incoming offers' : 'عروض واردة'}</span>
            <span className="dashboard-stat-value">{incomingOffers.length}</span>
            <span className="dashboard-stat-sub">{en ? 'Price offers from tenants' : 'عروض سعر من مستأجرين'}</span>
          </div>
        </div>

        <OwnerAnalytics
          myListings={myListings}
          payments={platformPayments}
          incomingCount={incomingOffers.length}
          incomingAccepted={incomingOffers.filter((o) => o.status === 'accepted').length}
        />

        <section className="dashboard-section">
          <div className="dashboard-section-head">
            <h2 className="favorites-h2 dashboard-section-title">{en ? 'My listings' : 'إعلاناتي'}</h2>
            <button type="button" className="dashboard-add-btn" onClick={onAddListing}>
              {en ? 'Add your place' : 'أضف مكانك'}
            </button>
          </div>

          {myListings.length === 0 ? (
            <div className="dashboard-empty">
              <EmptyState kind="key" />
              <p className="favorites-muted">{en ? 'No listings published yet. Publish your first place and start receiving offers.' : 'لسه ما نشرت إعلانات. انشر أول مكان وابدأ استقبل العروض.'}</p>
              <button type="button" className="favorites-primary-btn" onClick={onAddListing}>
                {en ? 'Add your place' : 'أضف مكانك'}
              </button>
            </div>
          ) : (
            <div className="dashboard-list">
              {myListings.map((listing) => (
                <article key={listing.id} className="dash-row-card">
                  <span className="dash-thumb">
                    <ListingArt listing={listing} index={0} seed={listing.id} />
                  </span>
                  <div className="dash-row-main">
                    <p className="dash-row-title">{en && listing.titleEn ? listing.titleEn : listing.title}</p>
                    <p className="dash-row-meta">
                      {en ? `EGP ${formatNumber(listing.monthlyRent)} / month` : `${formatNumber(listing.monthlyRent)} ج / شهر`} · {en ? `${formatNumber(listing.sizeM2)} m²` : `${formatNumber(listing.sizeM2)} م²`} · {en ? placeNameFor(listing.city, lang) : listing.city}
                    </p>
                  </div>
                  <div className="dash-row-side">
                    {verified && <span className="offer-status-chip is-accepted">{en ? 'Verified' : 'موثّق'}</span>}
                    <span className={`offer-status-chip ${listing.status === 'published' ? 'is-preliminary' : 'is-pending'}`}>
                      {listing.status === 'published' ? (en ? 'Published' : 'منشور') : en ? 'Paused' : 'موقوف'}
                    </span>
                    {(() => {
                      const expiry = featuredMap[listing.id];
                      const isFeatured = expiry ? Date.parse(expiry) > Date.now() : false;
                      return isFeatured ? (
                        <span className="offer-status-chip is-counter">
                          {en ? 'Featured until' : 'مميز حتى'} {new Date(expiry).getDate()}/{new Date(expiry).getMonth() + 1}
                        </span>
                      ) : (
                        <button type="button" className="dash-toggle-btn" onClick={() => onBoost(listing)}>
                          {en ? 'Feature your listing (EGP 99)' : 'ميّز إعلانك (99 ج)'}
                        </button>
                      );
                    })()}
                    <button
                      type="button"
                      className="dash-toggle-btn"
                      onClick={() => onToggleMyListing(listing.id)}
                    >
                      {listing.status === 'published' ? (en ? 'Pause publishing' : 'إيقاف النشر') : en ? 'Publish again' : 'نشر من جديد'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <h2 className="favorites-h2 dashboard-section-title">{en ? 'Incoming offers' : 'العروض الواردة'}</h2>
          <p className="dashboard-section-note">{en ? 'Demo offers arriving on your listings — accepting or rejecting updates their status.' : 'عروض تجريبية واردة على إعلاناتك — القبول أو الرفض بيحدّث حالتها.'}</p>
          <div className="dashboard-list">
            {incomingOffers.map((offer) => (
              <article key={offer.id} className="dash-row-card">
                <div className="dash-row-main">
                  <p className="dash-row-title">{titleFor(offer.listingId, offer.listingTitle)}</p>
                  <p className="dash-row-meta">
                    {en ? 'From' : 'من'} {offer.fromName} · {en ? 'offer' : 'عرض'} <strong>{en ? `EGP ${formatNumber(offer.amount)}` : `${formatNumber(offer.amount)} ج`}</strong> {en ? 'against rent' : 'من إيجار'}{' '}
                    {en ? `EGP ${formatNumber(offer.currentRent)}` : `${formatNumber(offer.currentRent)} ج`}
                    {typeof offer.completeness === 'number' && (
                      <span className="profile-completeness-chip">{en ? 'Profile complete' : 'ملف مكتمل'} {offer.completeness}%</span>
                    )}
                  </p>
                </div>
                <div className="dash-row-side">
                  <span
                    className={`offer-status-chip ${
                      offer.status === 'pending'
                        ? 'is-pending'
                        : offer.status === 'accepted'
                          ? 'is-accepted'
                          : 'is-rejected'
                    }`}
                  >
                    {offer.status === 'pending' ? (en ? 'Pending' : 'قيد الانتظار') : offer.status === 'accepted' ? (en ? 'Accepted' : 'مقبول') : en ? 'Rejected' : 'مرفوض'}
                  </span>
                  {offer.status === 'pending' && (
                    <div className="offer-counter-actions">
                      <button
                        type="button"
                        className="offer-accept-btn"
                        onClick={() =>
                          setIncomingOffers((prev) =>
                            prev.map((o) => (o.id === offer.id ? { ...o, status: 'accepted' as const } : o)),
                          )
                        }
                      >
                        {en ? 'Accept' : 'قبول'}
                      </button>
                      <button
                        type="button"
                        className="offer-reject-btn"
                        onClick={() =>
                          setIncomingOffers((prev) =>
                            prev.map((o) => (o.id === offer.id ? { ...o, status: 'rejected' as const } : o)),
                          )
                        }
                      >
                        {en ? 'Reject' : 'رفض'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <h2 className="favorites-h2 dashboard-section-title">{en ? 'Viewing requests' : 'طلبات المعاينة'}</h2>
          <div className="dashboard-list">
            {viewingRequests.map((request) => (
              <article key={request.id} className="dash-row-card">
                <div className="dash-row-main">
                  <p className="dash-row-title">{request.visitorName}</p>
                  <p className="dash-row-meta">
                    {titleFor(request.listingId, request.listingTitle)} · {request.date} · {en ? 'at' : 'الساعة'} {request.time}
                  </p>
                </div>
                <div className="dash-row-side">
                  <span
                    className={`offer-status-chip ${
                      request.status === 'pending'
                        ? 'is-pending'
                        : request.status === 'confirmed'
                          ? 'is-preliminary'
                          : 'is-rejected'
                    }`}
                  >
                    {request.status === 'pending'
                      ? en ? 'Pending' : 'قيد الانتظار'
                      : request.status === 'confirmed'
                        ? en ? 'Confirmed' : 'مؤكد'
                        : en ? 'Cancelled' : 'ملغي'}
                  </span>
                  {request.status === 'confirmed' && (
                    <button
                      type="button"
                      className="offer-reject-btn"
                      onClick={() => onChat(request.listingId, request.listingTitle, request.visitorName)}
                    >
                      {en ? 'Message' : 'مراسلة'}
                    </button>
                  )}
                  {request.status === 'pending' && (
                    <div className="offer-counter-actions">
                      <button
                        type="button"
                        className="offer-accept-btn"
                        onClick={() => {
                          setViewingRequests((prev) =>
                            prev.map((r) => (r.id === request.id ? { ...r, status: 'confirmed' as const } : r)),
                          );
                          onNotifyViewing(request);
                        }}
                      >
                        {en ? 'Confirm' : 'تأكيد'}
                      </button>
                      <button
                        type="button"
                        className="offer-reject-btn"
                        onClick={() =>
                          setViewingRequests((prev) =>
                            prev.map((r) => (r.id === request.id ? { ...r, status: 'cancelled' as const } : r)),
                          )
                        }
                      >
                        {en ? 'Cancel' : 'إلغاء'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <h2 className="favorites-h2 dashboard-section-title">{en ? 'Rent management' : 'إدارة الإيجار'}</h2>
          <p className="dashboard-section-note">{en ? 'Demo current-contract data for illustration — amounts and dates are computed from the place data.' : 'بيانات عقد تجريبي حالي للتوضيح — الأرقام والتواريخ محسوبة من بيانات المكان.'}</p>

          <div className="rental-card">
            <div className="rental-main">
              <p className="dash-row-title">{en && rentalListing.titleEn ? rentalListing.titleEn : rentalListing.title}</p>
              <p className="dash-row-meta">
                {en ? 'Tenant: Sarah Mahmoud' : 'المستأجر: سارة محمود'} · {en ? `EGP ${formatNumber(rentalListing.monthlyRent)} / month` : `${formatNumber(rentalListing.monthlyRent)} ج / شهر`}
              </p>
              <p className="dash-row-meta">
                {en ? 'Next due date: ' : 'موعد الاستحقاق القادم: '}<strong>{formatDate(dueDate)}</strong> — {en ? `${daysRemaining} days left` : <>باقي <strong>{daysRemaining} يوم</strong></>}
              </p>
            </div>
            <button type="button" className="offer-accept-btn rental-pay-btn" onClick={recordPayment}>
              {en ? 'Record a payment' : 'سجل دفعة'}
            </button>
          </div>

          <div className="dashboard-subgrid">
            <div className="dash-panel">
              <h3 className="dash-panel-title">{en ? 'Recorded payments' : 'المدفوعات المسجلة'}</h3>
              {payments.length === 0 ? (
                <p className="favorites-muted dash-panel-empty">{en ? 'No payments recorded yet. Record the first one with the button above.' : 'لسه ما سجلت دفعات. سجّل أول دفعة من الزرار فوق.'}</p>
              ) : (
                <ul className="dash-record-list">
                  {payments.map((payment) => (
                    <li key={payment.id} className="dash-record-row">
                      <span>
                        {payment.note} · {payment.dateLabel}
                      </span>
                      <strong>{en ? `EGP ${formatNumber(payment.amount)}` : `${formatNumber(payment.amount)} ج`}</strong>
                    </li>
                  ))}
                </ul>
              )}

              <label className="alert-toggle-row">
                <span>{en ? 'Payment due reminder' : 'تذكير بموعد الدفع'}</span>
                <button
                  type="button"
                  className={`alert-toggle ${remindersOn ? 'is-on' : ''}`}
                  onClick={toggleReminders}
                  aria-pressed={remindersOn}
                  aria-label={en ? 'Payment due reminder' : 'تذكير بموعد الدفع'}
                >
                  <span className="alert-toggle-thumb" />
                </button>
              </label>
            </div>

            <div className="dash-panel">
              <h3 className="dash-panel-title">{en ? 'New maintenance request' : 'طلب صيانة جديد'}</h3>
              <form onSubmit={submitMaintenance} className="maintenance-form">
                <label className="filters-field">
                  <span className="filters-field-label">{en ? 'Maintenance type' : 'نوع الصيانة'}</span>
                  <select
                    className="filters-input"
                    value={maintType}
                    onChange={(e) => setMaintType(e.target.value)}
                    aria-label={en ? 'Maintenance type' : 'نوع الصيانة'}
                  >
                    <option value="سباكة">{en ? 'Plumbing' : 'سباكة'}</option>
                    <option value="كهرباء">{en ? 'Electrical' : 'كهرباء'}</option>
                    <option value="تكييف">{en ? 'AC' : 'تكييف'}</option>
                    <option value="أخرى">{en ? 'Other' : 'أخرى'}</option>
                  </select>
                </label>
                <label className="filters-field">
                  <span className="filters-field-label">{en ? 'Problem description' : 'وصف المشكلة'}</span>
                  <textarea
                    className="offer-textarea"
                    rows={3}
                    placeholder={en ? 'Write the problem description…' : 'اكتب وصف المشكلة…'}
                    value={maintDescription}
                    onChange={(e) => setMaintDescription(e.target.value)}
                    aria-label={en ? 'Maintenance problem description' : 'وصف مشكلة الصيانة'}
                  />
                </label>
                <button type="submit" className="offer-accept-btn maintenance-submit">
                  {en ? 'Send request' : 'إرسال الطلب'}
                </button>
              </form>

              {maintenance.length > 0 && (
                <ul className="dash-record-list dash-maintenance-list">
                  {maintenance.map((item) => (
                    <li key={item.id} className="dash-record-row">
                      <span>
                        {en ? MAINT_EN[item.type] ?? item.type : item.type} — {item.description}
                      </span>
                      <span className="offer-status-chip is-counter">{en ? MAINT_EN[item.status] ?? item.status : item.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
