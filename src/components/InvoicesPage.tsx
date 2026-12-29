import { useState } from 'react';
import { formatNumber, type DemoUser } from '../data/listings';
import type { PaymentRecord } from '../data/money';
import { formatChatDate, formatChatTime } from '../data/social';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Invoice {
  number: string;
  kindLabel: string;
  label: string;
  amount: number;
  statusLabel: string;
  statusClass: string;
  dateLabel: string;
  methodLabel?: string;
  statusKey: 'pending' | 'confirmed' | 'rejected';
}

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
  const { lang } = useLang();
  const en = lang === 'en';
  const [selected, setSelected] = useState<Invoice | null>(null);

  const METHOD_LABELS: Record<PaymentRecord['method'], string> = {
    instapay: 'InstaPay',
    wallet: en ? 'E-wallet' : 'محفظة إلكترونية',
    card: en ? 'Bank card (demo)' : 'كارت بنكي (تجريبي)',
  };
  const statusOf = (s: PaymentRecord['status']): string =>
    s === 'pending' ? (en ? 'Pending confirmation' : 'قيد التأكيد') : s === 'confirmed' ? (en ? 'Paid' : 'تم الدفع') : en ? 'Rejected' : 'مرفوض';
  const money = (v: number) => (en ? `EGP ${formatNumber(v)}` : `${formatNumber(v)} ج`);

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'My invoices' : 'فواتيري'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'Log in to see your invoices' : 'سجّل دخولك عشان تشوف فواتيرك'}</h2>
            <p className="favorites-muted">{en ? 'Payment and recorded-rent receipts will be here.' : 'إيصالات المدفوعات والإيجارات المسجلة هتلاقيها هنا.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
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
      kindLabel: en ? 'Platform payment' : 'دفع عبر المنصة',
      label: p.label,
      amount: p.amount,
      statusLabel: statusOf(p.status),
      statusClass: p.status === 'pending' ? 'is-counter' : p.status === 'confirmed' ? 'is-preliminary' : 'is-rejected',
      dateLabel: `${formatChatDate(p.ts)} · ${formatChatTime(p.ts, lang)}`,
      methodLabel: METHOD_LABELS[p.method],
      statusKey: p.status,
    })),
    ...receipts.map((r) => ({
      number: `INV-${String(r.id).slice(-6)}`,
      kindLabel: en ? 'Rent receipt' : 'إيصال إيجار',
      label: r.note,
      amount: r.amount,
      statusLabel: en ? 'Paid' : 'تم الدفع',
      statusClass: 'is-preliminary',
      dateLabel: r.dateLabel,
      methodLabel: en ? 'Manual record' : 'تسجيل يدوي',
      statusKey: 'confirmed' as const,
    })),
  ];

  const confirmedTotal = invoices.filter((i) => i.statusKey === 'confirmed').reduce((sum, i) => sum + i.amount, 0);
  const pendingTotal = invoices.filter((i) => i.statusKey === 'pending').reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="favorites-page">
      <div className="notifications-container">
        <h1 className="favorites-h1">{en ? 'My invoices' : 'فواتيري'}</h1>
        <p className="favorites-muted payments-intro">{en ? 'All invoices and receipts are demo-only — no real transactions.' : 'كل الفواتير والإيصالات تجريبية للعرض — لم تتم أي عمليات حقيقية.'}</p>

        <div className="dashboard-stats invoices-stats">
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Total paid' : 'إجمالي المدفوع'}</span>
            <span className="dashboard-stat-value">{money(confirmedTotal)}</span>
            <span className="dashboard-stat-sub">{en ? 'Confirmed invoices' : 'فواتير مؤكدة'}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Pending confirmation' : 'قيد التأكيد'}</span>
            <span className="dashboard-stat-value">{money(pendingTotal)}</span>
            <span className="dashboard-stat-sub">{en ? 'Awaiting payment confirmation' : 'بانتظار تأكيد الدفع'}</span>
          </div>
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">{en ? 'Invoice count' : 'عدد الفواتير'}</span>
            <span className="dashboard-stat-value">{invoices.length}</span>
            <span className="dashboard-stat-sub">{en ? 'Recorded payments and receipts' : 'مدفوعات وإيصالات مسجلة'}</span>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'No invoices yet' : 'لسه ما عندكش فواتير'}</h2>
            <p className="favorites-muted">{en ? 'Any payment or recorded rent receipt will appear here with an invoice number.' : 'أي دفع أو إيصال إيجار مسجل هيظهر هنا برقم فاتورة.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              {en ? 'Explore places' : 'استكشف الأماكن'}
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
                  <strong className="payment-row-amount">{money(invoice.amount)}</strong>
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
              aria-label={en ? 'Invoice' : 'فاتورة'}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="login-close" onClick={() => setSelected(null)} aria-label={en ? 'Close' : 'إغلاق'}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
              <div className="invoice-print">
                <p className="contract-demo-label">{en ? 'Demo invoice — not a real accounting document' : 'فاتورة تجريبية — مش مستند محاسبي حقيقي'}</p>
                <h2 className="invoice-print-title">{en ? `Invoice ${selected.number}` : `فاتورة ${selected.number}`}</h2>
                <ul className="contract-facts">
                  <li>
                    <span>{en ? 'Type' : 'النوع'}</span>
                    <strong>{selected.kindLabel}</strong>
                  </li>
                  <li>
                    <span>{en ? 'Description' : 'البيان'}</span>
                    <strong>{selected.label}</strong>
                  </li>
                  <li>
                    <span>{en ? 'Date' : 'التاريخ'}</span>
                    <strong>{selected.dateLabel}</strong>
                  </li>
                  {selected.methodLabel && (
                    <li>
                      <span>{en ? 'Payment method' : 'طريقة الدفع'}</span>
                      <strong>{selected.methodLabel}</strong>
                    </li>
                  )}
                  <li>
                    <span>{en ? 'Status' : 'الحالة'}</span>
                    <strong>{selected.statusLabel}</strong>
                  </li>
                  <li>
                    <span>{en ? 'Amount' : 'المبلغ'}</span>
                    <strong>{money(selected.amount)}</strong>
                  </li>
                </ul>
              </div>
              <button type="button" className="login-continue-btn invoice-print-btn" onClick={() => window.print()}>
                {en ? 'Print invoice' : 'طباعة الفاتورة'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
