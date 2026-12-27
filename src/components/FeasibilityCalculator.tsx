import { useLang } from '../data/i18n';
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
  const { lang } = useLang();
  const tr = (ar: string, en: string) => (lang === 'en' ? en : ar);
  const egp = (n: number) => (lang === 'en' ? `EGP ${formatNumber(n)}` : `${formatNumber(n)} ج`);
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
        ? { text: tr('الإيجار مريح', 'Comfortable rent'), className: 'verdict verdict-good' }
        : result.percent <= 30
          ? { text: tr('مقبول بس احسبها', 'Manageable, but check'), className: 'verdict verdict-mid' }
          : { text: tr('الإيجار هيخنقك', 'Rent is too heavy'), className: 'verdict verdict-bad' };

  return (
    <section className="detail-section calculator-section">
      <h2 className="calculator-title">{tr('معاك كام؟', 'What can you afford?')}</h2>
      <p className="calculator-sub">
        {tr('احسب جدوى الإيجار ده على رأس مالك ودخلك الشهري المتوقع قبل ما تحجز المعاينة.', 'Check this rent against your capital and expected monthly income before booking.')}
      </p>

      <div className="calculator-box">
        <label className="calculator-field">
          <span className="calculator-label">{tr('رأس مالك المتاح (ج)', 'Available capital (EGP)')}</span>
          <input
            type="text"
            inputMode="numeric"
            className="calculator-input"
            placeholder={tr('مثال: 150,000', 'e.g. 150,000')}
            value={capitalRaw}
            onChange={(e) => setCapitalRaw(e.target.value)}
            aria-label={tr('رأس مالك المتاح بالجنيه', 'Available capital')}
          />
        </label>
        <label className="calculator-field">
          <span className="calculator-label">{tr('دخلك الشهري المتوقع (ج)', 'Expected monthly income (EGP)')}</span>
          <input
            type="text"
            inputMode="numeric"
            className="calculator-input"
            placeholder={tr('مثال: 60,000', 'e.g. 60,000')}
            value={incomeRaw}
            onChange={(e) => setIncomeRaw(e.target.value)}
            aria-label={tr('دخلك الشهري المتوقع بالجنيه', 'Expected monthly income')}
          />
        </label>
      </div>

      <div className="calculator-results">
        {result.percent !== null && verdict ? (
          <p className="calculator-line">
            {tr('الإيجار يمثل', 'Rent is')} <strong>{formatNumber(Math.round(result.percent))}%</strong> {tr('من دخلك الشهري', 'of your monthly income')}
            <span className={verdict.className}> · {verdict.text}</span>
          </p>
        ) : (
          <p className="calculator-line calculator-muted">
            {tr('اكتب دخلك الشهري المتوقع عشان نحسب نسبة الإيجار منه.', 'Enter your expected monthly income to see the rent share.')}
          </p>
        )}

        {result.buffer !== null ? (
          result.buffer >= 0 ? (
            <p className="calculator-line">
              {tr('رأس مالك يغطي أول دفعة و3 شهور إيجار، واحتياطيك:', 'Your capital covers the first payment and 3 months. Left over:')} <strong>{egp(result.buffer)}</strong>
            </p>
          ) : (
            <p className="calculator-line">
              {tr('ناقصك عشان تغطي أول دفعة و3 شهور إيجار:', 'Short of the first payment and 3 months by:')} <strong>{egp(Math.abs(result.buffer))}</strong>
            </p>
          )
        ) : (
          <p className="calculator-line calculator-muted">
            {tr('اكتب رأس مالك المتاح عشان نتأكد إنه يغطي أول دفعة و3 شهور إيجار.', 'Enter your capital to check it covers the first payment and 3 months of rent.')}
          </p>
        )}

        <p className="calculator-needed">
          {tr('المطلوب', 'Needed')}: {egp(result.first)} {tr('أول دفعة', 'first payment')} + {egp(result.threeMonths)} ({tr('3 شهور إيجار', '3 months rent')}) = {egp(result.needed)}
        </p>
      </div>
    </section>
  );
}
