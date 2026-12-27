import { useState } from 'react';
import { formatNumber, type DemoUser } from '../data/listings';
import type { PaymentRecord } from '../data/money';
import { formatChatDate, formatChatTime } from '../data/social';
import EmptyState from './EmptyState';

interface Invoice {
  number: string;
  kindLabel: string;
  label: string;
  amount: number;
  statusLabel: string;
  statusClass: string;
  dateLabel: string;
  methodLabel?: string;
}

const METHOD_LABELS: Record<PaymentRecord['method'], string> = {
  instapay: 'InstaPay',
  wallet: 'محفظة إلكترونية',
  card: 'كارت بنكي (تجريبي)',
};

interface Props {
  user: DemoUser | null;
  payments: PaymentRecord[];
  onLoginClick: () => void;
  onExplore: () => void;
}

interface RentReceiptRow {
  id: string;
  dateLabel: string;
  amount: number;
  note: string;
}

export default function InvoicesPage({ user, payments, onLoginClick, onExplore }: Props) {
  const [selected, setSelected] = useState<Invoice | null>(null);

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">فواتيري</h1>
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف فواتيرك</h2>
            <p className="favorites-muted">إيصالات المدفوعات والإيجارات المسجلة هتلاقيها هنا.</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  let receipts: RentReceiptRow[] = [];
  try {
    const raw = localStorage.getItem('rentiva-rent-payments');
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    receipts = Array.isArray(parsed) ? (parsed as RentReceiptRow[]) : [];
  } catch {
    receipts = [];
  }

  const invoices: Invoice[] = [
    ...payments.map((p) => ({
      number: `INV-${String(p.ts).slice(-6)}`,
      kindLabel: 'دفع عبر المنصة',
      label: p.label,
      amount: p.amount,
      statusLabel: p.status === 'pending' ? 'قيد التأكيد' : p.status === 'confirmed' ? 'تم الدفع' : 'مرفوض',
      statusClass: p.status === 'pending' ? 'is-counter' : p.status === 'confirmed' ? 'is-preliminary' : 'is-rejected',
      dateLabel: `${formatChatDate(p.ts)} · ${formatChatTime(p.ts)}`,
      methodLabel: METHOD_LABELS[p.method],
    })),
    ...receipts.map((r) => ({
      number: `INV-${String(r.id).slice(-6)}`,
      kindLabel: 'إيصال إيجار',
      label: r.note,
      amount: r.amount,
      statusLabel: 'تم الدفع',
      statusClass: 'is-preliminary',
      dateLabel: r.dateLabel,
      methodLabel: 'تسجيل يدوي',
    })),
  ];

  const confirmedTotal = invoices
    .filter((i) => i.statusLabel === 'تم الدفع')
    .reduce((sum, i) => sum + i.amount, 0);
  const pendingTotal = invoices
    .filter((i) => i.statusLabel === 'قيد التأكيد')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="favorites-page">
      <div className="notifications-container">
        <h1 className="favorites-h1">فواتيري</h1>
        <p className="favorites-muted payments-intro">كل الفواتير والإيصالات تجريبية للعرض — لم تتم أي عمليات حقيقية.</p>

        <div className="dashboard-stats invoices-stats">
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">إجمالي المدفوع</span>
            <span className="dashboard-stat-value">{formatNumber(confirmedTotal)} ج</span>
            <span className="dashboard-stat-sub">فواتير مؤكدة</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">قيد التأكيد</span>
            <span className="dashboard-stat-value">{formatNumber(pendingTotal)} ج</span>
            <span className="dashboard-stat-sub">بانتظار تأكيد الدفع</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">عدد الفواتير</span>
            <span className="dashboard-stat-value">{invoices.length}</span>
            <span className="dashboard-stat-sub">مدفوعات وإيصالات مسجلة</span>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">لسه ما عندكش فواتير</h2>
            <p className="favorites-muted">أي دفع أو إيصال إيجار مسجل هيظهر هنا برقم فاتورة.</p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              استكشف الأماكن
            </button>
          </div>
        ) : (
          <div className="dashboard-list">
            {invoices.map((invoice, i) => (
              <button key={`${invoice.number}-${i}`} type="button" className="dash-row-card invoice-row" onClick={() => setSelected(invoice)}>
                <div className="dash-row-main">
                  <p className="dash-row-title">{invoice.number} · {invoice.label}</p>
                  <p className="dash-row-meta">
                    {invoice.kindLabel} · {invoice.dateLabel}
                    {invoice.methodLabel ? ` · ${invoice.methodLabel}` : ''}
                  </p>
                </div>
                <div className="dash-row-side">
                  <span className={`offer-status-chip ${invoice.statusClass}`}>{invoice.statusLabel}</span>
                  <strong className="payment-row-amount">{formatNumber(invoice.amount)} ج</strong>
                </div>
              </button>
            ))}
          </div>
        )}

        {selected && (
          <div className="login-backdrop" onClick={() => setSelected(null)} role="presentation">
            <div
              className="login-modal invoice-modal"
              role="dialog"
              aria-modal="true"
              aria-label="فاتورة"
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="login-close" onClick={() => setSelected(null)} aria-label="إغلاق">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
              <div className="invoice-print">
                <p className="contract-demo-label">فاتورة تجريبية — مش مستند محاسبي حقيقي</p>
                <h2 className="invoice-print-title">فاتورة {selected.number}</h2>
                <ul className="contract-facts">
                  <li>
                    <span>النوع</span>
                    <strong>{selected.kindLabel}</strong>
                  </li>
                  <li>
                    <span>البيان</span>
                    <strong>{selected.label}</strong>
                  </li>
                  <li>
                    <span>التاريخ</span>
                    <strong>{selected.dateLabel}</strong>
                  </li>
                  {selected.methodLabel && (
                    <li>
                      <span>طريقة الدفع</span>
                      <strong>{selected.methodLabel}</strong>
                    </li>
                  )}
                  <li>
                    <span>الحالة</span>
                    <strong>{selected.statusLabel}</strong>
                  </li>
                  <li>
                    <span>المبلغ</span>
                    <strong>{formatNumber(selected.amount)} ج</strong>
                  </li>
                </ul>
              </div>
              <button type="button" className="login-continue-btn invoice-print-btn" onClick={() => window.print()}>
                طباعة الفاتورة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
