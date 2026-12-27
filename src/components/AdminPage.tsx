import { useEffect, useState } from 'react';
import { formatNumber, LISTINGS, type ListingType } from '../data/listings';
import type { PaymentRecord } from '../data/money';

export interface PendingListing {
  id: string;
  title: string;
  type: ListingType;
  rent: number;
  sizeM2: number;
  ownerName: string;
  area: string;
  city: string;
}

interface AdminVerification {
  id: string;
  name: string;
  role: 'owner' | 'tenant';
  maskedId: string;
  status: 'pending' | 'verified' | 'rejected';
}

interface AdminReport {
  id: string;
  listingTitle: string;
  reason: string;
  note: string;
  status: 'pending' | 'resolved' | 'dismissed';
}

type TabKey = 'listings' | 'verifications' | 'reports' | 'payments' | 'stats';

const PENDING_KEY = 'rentiva-admin-pending-listings';
const ADMIN_VER_KEY = 'rentiva-admin-verifications';
const REPORTS_KEY = 'rentiva-reports';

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

interface Props {
  payments: PaymentRecord[];
  stats: { listings: number; users: number; offers: number; revenue: number };
  onApproveListing: (item: PendingListing) => void;
  onConfirmPayment: (id: string) => void;
  onRejectPayment: (id: string) => void;
}

export default function AdminPage({ payments, stats, onApproveListing, onConfirmPayment, onRejectPayment }: Props) {
  const [tab, setTab] = useState<TabKey>('listings');

  const [pendingListings, setPendingListings] = useState<PendingListing[]>(() =>
    loadStored<PendingListing>(PENDING_KEY, [
      { id: 'pend1', title: 'محل عصير طازج في مدينة نصر', type: 'shop', rent: 9000, sizeM2: 40, ownerName: 'سامي رزق', area: 'الحي السابع', city: 'مدينة نصر' },
      { id: 'pend2', title: 'جراج عربية واحدة قرب المول', type: 'garage', rent: 4200, sizeM2: 20, ownerName: 'منال حسن', area: 'الحي الثاني', city: 'الشيخ زايد' },
      { id: 'pend3', title: 'معرض ملابس في التجمع', type: 'shop', rent: 21000, sizeM2: 110, ownerName: 'عمر فاروق', area: 'التجمع الخامس الشمالي', city: 'التجمع الخامس' },
    ]),
  );

  const [adminVerifications, setAdminVerifications] = useState<AdminVerification[]>(() =>
    loadStored<AdminVerification>(ADMIN_VER_KEY, [
      { id: 'av1', name: 'محمود عبد الرحمن', role: 'owner', maskedId: '••••••••••6789', status: 'pending' },
      { id: 'av2', name: 'ريم سامح', role: 'tenant', maskedId: '••••••••••1234', status: 'pending' },
    ]),
  );

  const [reports, setReports] = useState<AdminReport[]>(() => {
    const stored = loadStored<{ id: string; listingId: string; reason: string; note: string; status?: string }>(
      REPORTS_KEY,
      [],
    );
    const mapped = stored.map((r) => ({
      id: r.id,
      listingTitle: LISTINGS.find((l) => l.id === r.listingId)?.title ?? r.listingId,
      reason: r.reason,
      note: r.note,
      status: (r.status as AdminReport['status']) ?? 'pending',
    }));
    return mapped.length > 0
      ? mapped
      : [
          {
            id: 'rep-seed-1',
            listingTitle: LISTINGS[1].title,
            reason: 'سعر وهمي',
            note: 'السعر المعلن أقل بكتير من السوق في المنطقة.',
            status: 'pending' as const,
          },
        ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify(pendingListings));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [pendingListings]);

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_VER_KEY, JSON.stringify(adminVerifications));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [adminVerifications]);

  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [reports]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'listings', label: 'إعلانات' },
    { key: 'verifications', label: 'توثيقات' },
    { key: 'reports', label: 'بلاغات' },
    { key: 'payments', label: 'مدفوعات' },
    { key: 'stats', label: 'إحصائيات' },
  ];

  return (
    <div className="favorites-page">
      <div className="admin-container">
        <div className="admin-head">
          <h1 className="favorites-h1 admin-h1">لوحة الأدمن</h1>
          <span className="admin-demo-chip">وضع تجريبي</span>
        </div>
        <p className="favorites-muted admin-intro">
          لوحة تجريبية للعرض — كل العناصر والطلبات المعروضة بيانات توضيحية.
        </p>

        <div className="admin-tabs" role="tablist" aria-label="أقسام الأدمن">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`filter-chip admin-tab ${tab === t.key ? 'is-active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'listings' && (
          <div className="dashboard-list">
            {pendingListings.length === 0 ? (
              <p className="favorites-muted">ما فيش إعلانات قيد المراجعة دلوقتي.</p>
            ) : (
              pendingListings.map((item) => (
                <article key={item.id} className="dash-row-card">
                  <div className="dash-row-main">
                    <p className="dash-row-title">{item.title}</p>
                    <p className="dash-row-meta">
                      {item.type === 'shop' ? 'محل' : 'جراج'} · {formatNumber(item.rent)} ج / شهر ·{' '}
                      {formatNumber(item.sizeM2)} م² · {item.area}، {item.city} · المالك: {item.ownerName}
                    </p>
                  </div>
                  <div className="offer-counter-actions">
                    <button
                      type="button"
                      className="offer-accept-btn"
                      onClick={() => {
                        onApproveListing(item);
                        setPendingListings((prev) => prev.filter((p) => p.id !== item.id));
                      }}
                    >
                      موافقة ونشر
                    </button>
                    <button
                      type="button"
                      className="offer-reject-btn"
                      onClick={() => setPendingListings((prev) => prev.filter((p) => p.id !== item.id))}
                    >
                      رفض
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'verifications' && (
          <div className="dashboard-list">
            {adminVerifications.map((item) => (
              <article key={item.id} className="dash-row-card">
                <div className="dash-row-main">
                  <p className="dash-row-title">{item.name}</p>
                  <p className="dash-row-meta">
                    {item.role === 'owner' ? 'مالك' : 'مستأجر'} · الرقم القومي: {item.maskedId}
                  </p>
                </div>
                <div className="dash-row-side">
                  <span
                    className={`offer-status-chip ${
                      item.status === 'pending' ? 'is-counter' : item.status === 'verified' ? 'is-preliminary' : 'is-rejected'
                    }`}
                  >
                    {item.status === 'pending' ? 'قيد المراجعة' : item.status === 'verified' ? 'موثّق' : 'مرفوض'}
                  </span>
                  {item.status === 'pending' && (
                    <div className="offer-counter-actions">
                      <button
                        type="button"
                        className="offer-accept-btn"
                        onClick={() =>
                          setAdminVerifications((prev) =>
                            prev.map((v) => (v.id === item.id ? { ...v, status: 'verified' as const } : v)),
                          )
                        }
                      >
                        اعتماد
                      </button>
                      <button
                        type="button"
                        className="offer-reject-btn"
                        onClick={() =>
                          setAdminVerifications((prev) =>
                            prev.map((v) => (v.id === item.id ? { ...v, status: 'rejected' as const } : v)),
                          )
                        }
                      >
                        رفض
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <div className="dashboard-list">
            {reports.length === 0 ? (
              <p className="favorites-muted">ما فيش بلاغات حالياً.</p>
            ) : (
              reports.map((report) => (
                <article key={report.id} className="dash-row-card">
                  <div className="dash-row-main">
                    <p className="dash-row-title">{report.listingTitle}</p>
                    <p className="dash-row-meta">
                      السبب: {report.reason}
                      {report.note ? ` · ${report.note}` : ''}
                    </p>
                  </div>
                  <div className="dash-row-side">
                    <span
                      className={`offer-status-chip ${
                        report.status === 'pending' ? 'is-counter' : report.status === 'resolved' ? 'is-preliminary' : 'is-pending'
                      }`}
                    >
                      {report.status === 'pending' ? 'قيد المراجعة' : report.status === 'resolved' ? 'تم الحل' : 'تم التجاهل'}
                    </span>
                    {report.status === 'pending' && (
                      <div className="offer-counter-actions">
                        <button
                          type="button"
                          className="offer-accept-btn"
                          onClick={() =>
                            setReports((prev) =>
                              prev.map((r) => (r.id === report.id ? { ...r, status: 'resolved' as const } : r)),
                            )
                          }
                        >
                          تم الحل
                        </button>
                        <button
                          type="button"
                          className="offer-reject-btn"
                          onClick={() =>
                            setReports((prev) =>
                              prev.map((r) => (r.id === report.id ? { ...r, status: 'dismissed' as const } : r)),
                            )
                          }
                        >
                          تجاهل
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'payments' && (
          <div className="dashboard-list">
            {payments.length === 0 ? (
              <p className="favorites-muted">ما فيش مدفوعات مسجلة لسه.</p>
            ) : (
              payments.map((payment) => (
                <article key={payment.id} className="dash-row-card">
                  <div className="dash-row-main">
                    <p className="dash-row-title">{payment.label}</p>
                    <p className="dash-row-meta">
                      {formatNumber(payment.amount)} ج · {payment.receiptName || 'بدون إيصال مرفوع'}
                    </p>
                  </div>
                  <div className="dash-row-side">
                    <span
                      className={`offer-status-chip ${
                        payment.status === 'pending'
                          ? 'is-counter'
                          : payment.status === 'confirmed'
                            ? 'is-preliminary'
                            : 'is-rejected'
                      }`}
                    >
                      {payment.status === 'pending' ? 'قيد التأكيد' : payment.status === 'confirmed' ? 'تم الدفع' : 'مرفوض'}
                    </span>
                    {payment.status === 'pending' && (
                      <div className="offer-counter-actions">
                        <button type="button" className="offer-accept-btn" onClick={() => onConfirmPayment(payment.id)}>
                          تأكيد
                        </button>
                        <button type="button" className="offer-reject-btn" onClick={() => onRejectPayment(payment.id)}>
                          رفض
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'stats' && (
          <div className="dashboard-stats admin-stats">
            <div className="dashboard-stat-card">
              <span className="dashboard-stat-label">إعلانات</span>
              <span className="dashboard-stat-value">{stats.listings}</span>
              <span className="dashboard-stat-sub">إجمالي المنشور والمنتظر</span>
            </div>
            <div className="dashboard-stat-card">
              <span className="dashboard-stat-label">مستخدمين تجريبي</span>
              <span className="dashboard-stat-value">{formatNumber(stats.users)}</span>
              <span className="dashboard-stat-sub">رقم تجريبي للتوضيح</span>
            </div>
            <div className="dashboard-stat-card">
              <span className="dashboard-stat-label">عروض</span>
              <span className="dashboard-stat-value">{stats.offers}</span>
              <span className="dashboard-stat-sub">عروض مقدمة في المنصة</span>
            </div>
            <div className="dashboard-stat-card">
              <span className="dashboard-stat-label">إيراد تجريبي</span>
              <span className="dashboard-stat-value">{formatNumber(stats.revenue)} ج</span>
              <span className="dashboard-stat-sub">من المدفوعات المؤكدة التجريبية</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
