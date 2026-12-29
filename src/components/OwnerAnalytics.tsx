import { useMemo, useState } from 'react';
import { formatNumber, type MyListing } from '../data/listings';
import type { PaymentRecord } from '../data/money';
import { useLang } from '../data/i18n';

interface Props {
  myListings: MyListing[];
  payments: PaymentRecord[];
  incomingCount: number;
  incomingAccepted: number;
}

function hashOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) * (i + 2);
  return n;
}

export default function OwnerAnalytics({ myListings, payments, incomingCount, incomingAccepted }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [range, setRange] = useState<'week' | 'month'>('week');

  const { bars, maxBar } = useMemo(() => {
    const seed = myListings.reduce((sum, l) => sum + hashOf(l.id), 0) || 97;
    const days = range === 'week' ? 7 : 28;
    const values = Array.from({ length: days }, (_, i) => {
      const base = 40 + ((seed * (i + 3) * 37) % 180);
      return Math.round(base * (0.6 + ((seed + i * 13) % 10) / 12));
    });
    return { bars: values, maxBar: Math.max(...values, 1) };
  }, [myListings, range]);

  const conversion = incomingCount > 0 ? Math.round((incomingAccepted / incomingCount) * 100) : 0;
  const confirmedIncome = payments.filter((p) => p.status === 'confirmed').reduce((sum, p) => sum + p.amount, 0);

  let receiptsTotal = 0;
  try {
    const raw = localStorage.getItem('rentiva-rent-payments');
    const parsed = raw ? (JSON.parse(raw) as { amount?: number }[]) : [];
    if (Array.isArray(parsed)) receiptsTotal = parsed.reduce((s, r) => s + (r.amount ?? 0), 0);
  } catch {
    receiptsTotal = 0;
  }

  const W = 560;
  const H = 180;
  const barW = W / bars.length;

  return (
    <section className="dashboard-section owner-analytics-section">
      <div className="dashboard-section-head">
        <h2 className="favorites-h2 dashboard-section-title">{en ? 'Owner analytics' : 'تحليلات المالك'}</h2>
        <div className="host-type-toggle analytics-range-toggle" role="group" aria-label={en ? 'Period' : 'الفترة'}>
          <button
            type="button"
            className={`host-type-btn analytics-range-btn ${range === 'week' ? 'is-active' : ''}`}
            onClick={() => setRange('week')}
            aria-pressed={range === 'week'}
          >
            {en ? 'Week' : 'أسبوع'}
          </button>
          <button
            type="button"
            className={`host-type-btn analytics-range-btn ${range === 'month' ? 'is-active' : ''}`}
            onClick={() => setRange('month')}
            aria-pressed={range === 'month'}
          >
            {en ? 'Month' : 'شهر'}
          </button>
        </div>
      </div>
      <p className="dashboard-section-note">
        {en ? 'Demo analytics computed from your listings and payments data.' : 'تحليلات تجريبية محسوبة من بيانات إعلاناتك ومدفوعاتك.'}
      </p>

      <div className="analytics-grid">
        <div className="dash-panel analytics-chart-panel">
          <p className="dash-panel-title">{en ? 'Views' : 'المشاهدات'} {!en && <span className="analytics-demo-tag">تجريبي</span>}</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="analytics-chart" role="img" aria-label={en ? 'Views chart' : 'رسم بياني للمشاهدات'}>
            {bars.map((value, i) => {
              const h = Math.max(6, (value / maxBar) * (H - 44));
              return (
                <rect
                  key={i}
                  x={i * barW + barW * 0.18}
                  y={H - 24 - h}
                  width={barW * 0.64}
                  height={h}
                  rx={range === 'month' ? 2 : 5}
                  className="analytics-bar"
                />
              );
            })}
            <line x1="0" y1={H - 24} x2={W} y2={H - 24} className="analytics-axis" />
          </svg>
          <p className="analytics-chart-total">
            {en ? 'Total views' : 'إجمالي المشاهدات'}: <strong>{formatNumber(bars.reduce((s, v) => s + v, 0))}</strong>
          </p>
        </div>

        <div className="dash-panel analytics-side-panels">
          <div className="analytics-metric">
            <p className="dash-panel-title analytics-metric-title">{en ? 'Offers conversion' : 'تحويل العروض'}</p>
            <p className="analytics-metric-value">
              {conversion}% <span className="analytics-metric-sub">({incomingAccepted}/{incomingCount})</span>
            </p>
            <div className="checklist-progress-track" role="progressbar" aria-valuenow={conversion} aria-valuemin={0} aria-valuemax={100} aria-label={en ? 'Offers conversion percent' : 'نسبة تحويل العروض'}>
              <div className="checklist-progress-fill" style={{ width: `${conversion}%` }} />
            </div>
          </div>

          <div className="analytics-metric">
            <p className="dash-panel-title analytics-metric-title">{en ? 'Income summary' : 'ملخص الدخل'}</p>
            <p className="analytics-metric-line">
              {en ? 'Confirmed platform payments' : 'مدفوعات منصة مؤكدة'}: <strong>{en ? `EGP ${formatNumber(confirmedIncome)}` : `${formatNumber(confirmedIncome)} ج`}</strong>
            </p>
            <p className="analytics-metric-line">
              {en ? 'Recorded rent receipts' : 'إيصالات إيجار مسجلة'}: <strong>{en ? `EGP ${formatNumber(receiptsTotal)}` : `${formatNumber(receiptsTotal)} ج`}</strong>
            </p>
            <p className="analytics-metric-total">
              {en ? 'Total' : 'الإجمالي'}: <strong>{en ? `EGP ${formatNumber(confirmedIncome + receiptsTotal)}` : `${formatNumber(confirmedIncome + receiptsTotal)} ج`}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
