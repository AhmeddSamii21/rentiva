import { formatNumber, type Listing } from '../data/listings';

const MONTHS = ['يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const FACTORS = [0.86, 0.9, 0.93, 0.96, 0.98, 1];

export default function PriceHistory({ listing }: { listing: Listing }) {
  let n = 0;
  for (let i = 0; i < listing.id.length; i += 1) n += listing.id.charCodeAt(i) * (i + 2);
  const points = FACTORS.map((factor, i) => {
    if (i === FACTORS.length - 1) return listing.monthlyRent;
    const jitter = ((n + i * 7) % 5) / 100;
    return Math.round((listing.monthlyRent * (factor + jitter * 0.4)) / 10) * 10;
  });

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(1, max - min);
  const W = 560;
  const H = 170;
  const PAD = 18;
  const coords = points.map((value, i) => {
    const x = PAD + (i * (W - PAD * 2)) / (points.length - 1);
    const y = H - 34 - ((value - min) / range) * (H - 70);
    return { x, y, value };
  });
  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  const changePct = prev > 0 ? ((last - prev) / prev) * 100 : 0;
  const changeText = `${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}%`;
  const changeClass = changePct > 0 ? 'is-up' : changePct < 0 ? 'is-down' : '';

  return (
    <section className="detail-section">
      <div className="price-history-head">
        <h2 className="detail-h2 price-history-heading">تاريخ السعر</h2>
        <span className={`price-history-change ${changeClass}`}>
          آخر تغيير: {changeText}
        </span>
      </div>
      <p className="price-history-note">سجل تجريبي لحركة السعر في آخر 6 شهور — للتوضيح فقط.</p>

      <svg viewBox={`0 0 ${W} ${H}`} className="price-history-chart" role="img" aria-label="رسم بياني لتاريخ الإيجار التجريبي">
        <polyline points={`${PAD},${H - 34} ${W - PAD},${H - 34}`} className="price-history-axis" />
        <polyline points={polyline} className="price-history-line" />
        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r="4.5" className="price-history-dot" />
            <text x={c.x} y={c.y - 10} textAnchor="middle" className="price-history-value">
              {formatNumber(c.value)}
            </text>
            <text x={c.x} y={H - 12} textAnchor="middle" className="price-history-month">
              {MONTHS[i]}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}
