import { useState } from 'react';
import { useLang } from '../data/i18n';

const ITEMS = [
  'قراءة عداد الكهرباء',
  'قراءة عداد المياه',
  'حالة الحوائط والأرضيات',
  'المفاتيح (العدد)',
  'صور حالة المكان',
  'الشيش/الباب شغال',
  'الحمام والسباكة',
];

export default function HandoverChecklist({ listingId }: { listingId: string }) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const labels = en ? ['Read the electricity meter', 'Read the water meter', 'Condition of walls and floors', 'Keys (count)', 'Photos of the place condition', 'Shutters/door working', 'Bathroom and plumbing'] : ITEMS;
  const storageKey = `rentiva-checklist-${listingId}`;
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  const persist = (next: string[]) => {
    setChecked(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  };

  const toggle = (item: string) => {
    persist(checked.includes(item) ? checked.filter((c) => c !== item) : [...checked, item]);
  };

  const reset = () => {
    persist([]);
  };

  const done = ITEMS.filter((item) => checked.includes(item)).length;
  const pct = Math.round((done / ITEMS.length) * 100);

  return (
    <section className="detail-section">
      <div className="checklist-head">
        <h2 className="detail-h2 checklist-heading">{t('handoverList')}</h2>
        <button type="button" className="checklist-reset" onClick={reset}>
          {en ? 'Reset' : 'إعادة تعيين'}
        </button>
      </div>

      <div className="checklist-progress-row">
        <div className="checklist-progress-track" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={ITEMS.length} aria-label={en ? 'Handover checklist progress' : 'تقدم قائمة الاستلام'}>
          <div className="checklist-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="checklist-progress-label">
          {en ? `${done} of ${ITEMS.length}` : `${done} من ${ITEMS.length}`}
        </span>
      </div>

      <div className="checklist-items">
        {ITEMS.map((item, itemIndex) => {
          const isChecked = checked.includes(item);
          return (
            <label key={item} className={`checklist-item ${isChecked ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="checklist-checkbox"
                checked={isChecked}
                onChange={() => toggle(item)}
              />
              <span>{labels[itemIndex]}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
