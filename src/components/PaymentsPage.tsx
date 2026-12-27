import { formatNumber, type DemoUser } from '../data/listings';
import type { PaymentRecord } from '../data/money';
import { formatChatDate, formatChatTime } from '../data/social';
import EmptyState from './EmptyState';

interface Props {
  user: DemoUser | null;
  payments: PaymentRecord[];
  onLoginClick: () => void;
  onExplore: () => void;
}

const METHOD_LABELS: Record<PaymentRecord['method'], string> = {
  instapay: 'InstaPay',
  wallet: 'محفظة إلكترونية',
  card: 'كارت بنكي (تجريبي)',
};

const STATUS_LABELS: Record<PaymentRecord['status'], string> = {
  pending: 'قيد التأكيد',
  confirmed: 'تم الدفع',
  rejected: 'مرفوض',
};

export default function PaymentsPage({ user, payments, onLoginClick, onExplore }: Props) {
  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">المدفوعات</h1>
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف مدفوعاتك</h2>
            <p className="favorites-muted">إيصالات العمولات والاشتراكات والإعلانات المميزة هتظهر هنا.</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <div className="notifications-container">
        <h1 className="favorites-h1">المدفوعات</h1>
        <p className="favorites-muted payments-intro">
          كل المدفوعات هنا تجريبية للعرض — لم تتم أي عملية دفع حقيقية.
        </p>

        {payments.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="tag" />
            <h2 className="favorites-h2">لسه ما عندكش مدفوعات</h2>
            <p className="favorites-muted">لما تدفع عمولة أو اشتراك أو تميّز إعلان، الإيصال هيظهر هنا.</p>
            <button type="button" className="favorites-primary-btn" onClick={onExplore}>
              استكشف الأماكن
            </button>
          </div>
        ) : (
          <div className="dashboard-list">
            {payments.map((payment) => (
              <article key={payment.id} className="dash-row-card payment-row">
                <div className="dash-row-main">
                  <p className="dash-row-title">{payment.label}</p>
                  <p className="dash-row-meta">
                    {METHOD_LABELS[payment.method]} · {formatChatDate(payment.ts)} · {formatChatTime(payment.ts)}
                    {payment.receiptName ? ` · الإيصال: ${payment.receiptName}` : ''}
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
                  <strong className="payment-row-amount">{formatNumber(payment.amount)} ج</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
