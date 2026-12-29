import { formatNumber, type DemoUser } from '../data/listings';
import type { PaymentRecord } from '../data/money';
import { formatChatDate, formatChatTime } from '../data/social';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Props {
  user: DemoUser | null;
  payments: PaymentRecord[];
  onLoginClick: () => void;
  onExplore: () => void;
}

export default function PaymentsPage({ user, payments, onLoginClick, onExplore }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const METHOD_LABELS: Record<PaymentRecord['method'], string> = {
    instapay: 'InstaPay',
    wallet: en ? 'E-wallet' : 'محفظة إلكترونية',
    card: en ? 'Bank card (demo)' : 'كارت بنكي (تجريبي)',
  };
  const STATUS_LABELS: Record<PaymentRecord['status'], string> = {
    pending: en ? 'Pending confirmation' : 'قيد التأكيد',
    confirmed: en ? 'Paid' : 'تم الدفع',
    rejected: en ? 'Rejected' : 'مرفوض',
  };
  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'Payments' : 'المدفوعات'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'Log in to see your payments' : 'سجّل دخولك عشان تشوف مدفوعاتك'}</h2>
            <p className="favorites-muted">{en ? 'Receipts for commissions, subscriptions and featured listings will appear here.' : 'إيصالات العمولات والاشتراكات والإعلانات المميزة هتظهر هنا.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <div className="notifications-container">
        <h1 className="favorites-h1">{en ? 'Payments' : 'المدفوعات'}</h1>
        <p className="favorites-muted payments-intro">
          {en ? 'All payments here are demo-only — no real payment was made.' : 'كل المدفوعات هنا تجريبية للعرض — لم تتم أي عملية دفع حقيقية.'}
        </p>

        {payments.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">{en ? 'No payments yet' : 'لسه ما عندكش مدفوعات'}</h2>
            <p className="favorites-muted">{en ? 'When you pay a commission, subscription or featuring fee, the receipt will appear here.' : 'لما تدفع عمولة أو اشتراك أو تميّز إعلان، الإيصال هيظهر هنا.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              {en ? 'Explore places' : 'استكشف الأماكن'}
            </button>
          </div>
        ) : (
          <div className="dashboard-list">
            {payments.map((payment) => (
              <article key={payment.id} className="dash-row-card payment-row">
                <div className="dash-row-main">
                  <p className="dash-row-title">{payment.label}</p>
                  <p className="dash-row-meta">
                    {METHOD_LABELS[payment.method]} · {formatChatDate(payment.ts)} · {formatChatTime(payment.ts, lang)}
                    {payment.receiptName ? (en ? ` · Receipt: ${payment.receiptName}` : ` · الإيصال: ${payment.receiptName}`) : ''}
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
                    {STATUS_LABELS[payment.status]}
                  </span>
                  <strong className="payment-row-amount">{en ? `EGP ${formatNumber(payment.amount)}` : `${formatNumber(payment.amount)} ج`}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
