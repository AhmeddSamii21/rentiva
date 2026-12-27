import { useEffect, useMemo, useState } from 'react';
import { firstPayment, formatNumber, type Listing } from '../data/listings';

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function loadFeasibility(): { capital: string; income: string } {
  try {
    const raw = localStorage.getItem('rentiva-feasibility');
    const parsed = raw ? (JSON.parse(raw) as { capital?: string; income?: string }) : null;
    return { capital: parsed?.capital ?? '', income: parsed?.income ?? '' };
  } catch {
    return { capital: '', income: '' };
  }
}

export default function FeasibilityCalculator({ listing }: { listing: Listing }) {
  const initial = useMemo(loadFeasibility, []);
  const [capitalRaw, setCapitalRaw] = useState(initial.capital);
  const [incomeRaw, setIncomeRaw] = useState(initial.income);

  useEffect(() => {
    try {
      localStorage.setItem('rentiva-feasibility', JSON.stringify({ capital: capitalRaw, income: incomeRaw }));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  }, [capitalRaw, incomeRaw]);

  const capital = parseAmount(capitalRaw);
  const income = parseAmount(incomeRaw);

  const result = useMemo(() => {
    const first = firstPayment(listing);
    const threeMonths = 3 * listing.monthlyRent;
    const needed = first + threeMonths;
    const percent = income ? (listing.monthlyRent / income) * 100 : null;
    const buffer = capital !== null ? capital - needed : null;
    return { first, threeMonths, needed, percent, buffer };
  }, [listing, capital, income]);

  const verdict =
    result.percent === null
      ? null
      : result.percent <= 20
        ? { text: 'الإيجار مريح', className: 'verdict verdict-good' }
        : result.percent <= 30
          ? { text: 'مقبول بس احسبها', className: 'verdict verdict-mid' }
          : { text: 'الإيجار هيخنقك', className: 'verdict verdict-bad' };

  return (
    <section className="detail-section calculator-section">
      <h2 className="calculator-title">معاك كام؟</h2>
      <p className="calculator-sub">
        احسب جدوى الإيجار ده على رأس مالك ودخلك الشهري المتوقع قبل ما تحجز المعاينة.
      </p>

      <div className="calculator-box">
        <label className="calculator-field">
          <span className="calculator-label">رأس مالك المتاح (ج)</span>
          <input
            type="text"
            inputMode="numeric"
            className="calculator-input"
            placeholder="مثال: 150,000"
            value={capitalRaw}
            onChange={(e) => setCapitalRaw(e.target.value)}
            aria-label="رأس مالك المتاح بالجنيه"
          />
        </label>
        <label className="calculator-field">
          <span className="calculator-label">دخلك الشهري المتوقع (ج)</span>
          <input
            type="text"
            inputMode="numeric"
            className="calculator-input"
            placeholder="مثال: 60,000"
            value={incomeRaw}
            onChange={(e) => setIncomeRaw(e.target.value)}
            aria-label="دخلك الشهري المتوقع بالجنيه"
          />
        </label>
      </div>

      <div className="calculator-results">
        {result.percent !== null && verdict ? (
          <p className="calculator-line">
            الإيجار يمثل <strong>{formatNumber(Math.round(result.percent))}%</strong> من دخلك الشهري
            <span className={verdict.className}> · {verdict.text}</span>
          </p>
        ) : (
          <p className="calculator-line calculator-muted">
            اكتب دخلك الشهري المتوقع عشان نحسب نسبة الإيجار منه.
          </p>
        )}

        {result.buffer !== null ? (
          result.buffer >= 0 ? (
            <p className="calculator-line">
              رأس مالك يغطي أول دفعة و3 شهور إيجار، وهيتبقى معاك{' '}
              <strong>{formatNumber(result.buffer)} ج</strong> كاحتياطي.
            </p>
          ) : (
            <p className="calculator-line">
              رأس مالك مش هيغطي المطلوب كله، ناقصك{' '}
              <strong>{formatNumber(Math.abs(result.buffer))} ج</strong> عشان تغطي أول دفعة و3 شهور إيجار.
            </p>
          )
        ) : (
          <p className="calculator-line calculator-muted">
            اكتب رأس مالك المتاح عشان نتأكد إنه يغطي أول دفعة و3 شهور إيجار.
          </p>
        )}

        <p className="calculator-needed">
          المطلوب: {formatNumber(result.first)} ج أول دفعة + {formatNumber(result.threeMonths)} ج
          (3 شهور إيجار) = {formatNumber(result.needed)} ج
        </p>
      </div>
    </section>
  );
}
