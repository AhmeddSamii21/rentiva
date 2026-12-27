import { ACTIVITIES } from '../data/listings';
import { useLang } from '../data/i18n';
import type { ResultsTab } from '../data/searchFilters';

const ACTIVITY_EN: Record<string, string> = {
  'كافيه ومطعم': 'Café & restaurant',
  'ملابس ومعرض': 'Clothing & showroom',
  'صالون وبوتيك': 'Salon & boutique',
  'ورشة ومخزن': 'Workshop & storage',
  'جراج عربية': 'Car garage',
};
const BUDGETS = [5000, 10000, 20000, 30000, 50000];

export interface SelectProps {
  tab: ResultsTab;
  activity: string | null;
  maxPrice: string;
  onTypeChange: (tab: ResultsTab, activity: string | null) => void;
  onMaxPriceChange: (maxPrice: string) => void;
}

export default function SearchSelects({ tab, activity, maxPrice, onTypeChange, onMaxPriceChange }: SelectProps) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const budgets = maxPrice && !BUDGETS.includes(Number(maxPrice)) ? [...BUDGETS, Number(maxPrice)] : BUDGETS;
  return (
    <>
      <div className="search-divider" aria-hidden="true" />
      <label className="search-segment">
        <span className="search-segment-label">{t('searchTypeLabel')}</span>
        <select
          className="search-select"
          value={activity ?? tab}
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'all' || v === 'shop' || v === 'garage') onTypeChange(v, null);
            else onTypeChange('all', v);
          }}
        >
          <option value="all">{en ? 'All' : 'الكل'}</option>
          <option value="shop">{en ? 'Shops' : 'محلات'}</option>
          <option value="garage">{en ? 'Garages' : 'جراجات'}</option>
          {ACTIVITIES.map((a) => (
            <option key={a} value={a}>
              {en ? ACTIVITY_EN[a] : a}
            </option>
          ))}
        </select>
      </label>
      <div className="search-divider" aria-hidden="true" />
      <label className="search-segment">
        <span className="search-segment-label">{t('budget')}</span>
        <select className="search-select" value={maxPrice} onChange={(e) => onMaxPriceChange(e.target.value)}>
          <option value="">{en ? 'Any budget' : 'أي ميزانية'}</option>
          {budgets.map((b) => (
            <option key={b} value={String(b)}>
              {en ? `Up to ${b.toLocaleString('en-US')}` : `لحد ${b.toLocaleString('en-US')} ج`}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
