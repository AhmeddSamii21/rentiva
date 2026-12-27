import { formatNumber, type DemoUser } from '../data/listings';
import { PLANS, type PlanKey } from '../data/money';
import EmptyState from './EmptyState';

interface Props {
  user: DemoUser | null;
  currentPlan: PlanKey;
  onUpgrade: (plan: PlanKey) => void;
  onLoginClick: () => void;
}

export default function PlansPage({ user, currentPlan, onUpgrade, onLoginClick }: Props) {
  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">خطط الملاك</h1>
          <div className="favorites-empty">
            <EmptyState kind="key" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف الخطط</h2>
            <p className="favorites-muted">اختر الخطة المناسبة لحجم نشاطك وسرعة نمو إعلاناتك.</p>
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
      <div className="plans-container">
        <h1 className="favorites-h1 plans-h1">خطط الملاك</h1>
        <p className="favorites-muted plans-intro">
          الأسعار تجريبية للعرض. الخطة المجانية بتغطي إعلاناً واحداً فقط — رقّي خطتك عشان تنشر أكتر.
        </p>

        <div className="plans-grid">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.key;
            return (
              <article key={plan.key} className={`plan-card ${isCurrent ? 'is-current' : ''}`}>
                {isCurrent && <span className="plan-current-chip">خطتك الحالية</span>}
                <h2 className="plan-name">{plan.name}</h2>
                <p className="plan-price">
                  {plan.price === 0 ? (
                    'مجاني'
                  ) : (
                    <>
                      <strong>{formatNumber(plan.price)} ج</strong> <span>/ شهرياً</span>
                    </>
                  )}
                </p>
                <ul className="plan-features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M4 12.5l5 5L20 6.5" />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {!isCurrent && plan.key !== 'free' && (
                  <button type="button" className="plan-upgrade-btn" onClick={() => onUpgrade(plan.key)}>
                    رقّي لخطة {plan.name}
                  </button>
                )}
                {!isCurrent && plan.key === 'free' && (
                  <button type="button" className="plan-upgrade-btn is-ghost" onClick={() => onUpgrade(plan.key)}>
                    الرجوع للمجاني
                  </button>
                )}
                {isCurrent && <span className="plan-active-note">مفعّلة على حسابك حالياً</span>}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
