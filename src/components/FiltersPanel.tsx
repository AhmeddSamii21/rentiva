import { useEffect, useState } from 'react';
import { EMPTY_FILTERS, type FilterState } from '../data/searchFilters';
import { useLang } from '../data/i18n';

interface Props {
  open: boolean;
  applied: FilterState;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  onClearAll: () => void;
  countFor: (draft: FilterState) => number;
}

export default function FiltersPanel({ open, applied, onClose, onApply, onClearAll, countFor }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [draft, setDraft] = useState<FilterState>(applied);

  useEffect(() => {
    if (open) setDraft(applied);
  }, [open, applied]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const set = (patch: Partial<FilterState>) => setDraft((d) => ({ ...d, ...patch }));
  const count = countFor(draft);

  const clear = () => {
    setDraft(EMPTY_FILTERS);
    onClearAll();
  };

  return (
    <div className="filters-backdrop" onClick={onClose} role="presentation">
      <div
        className="filters-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('filters')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="filters-head">
          <h2 className="filters-title">{t('filters')}</h2>
          <button type="button" className="filters-close" onClick={onClose} aria-label={t('close')}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div className="filters-body">
          <section className="filters-section">
            <h3 className="filters-section-title">{en ? 'Price range (monthly rent in EGP)' : 'نطاق السعر (الإيجار الشهري بالجنيه)'}</h3>
            <div className="filters-price-row">
              <label className="filters-field">
                <span className="filters-field-label">{en ? 'Minimum' : 'الحد الأدنى'}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="filters-input"
                  placeholder={en ? 'Any price' : 'أي سعر'}
                  value={draft.minPrice}
                  onChange={(e) => set({ minPrice: e.target.value })}
                  aria-label={en ? 'Minimum price' : 'الحد الأدنى للسعر'}
                />
              </label>
              <label className="filters-field">
                <span className="filters-field-label">{en ? 'Maximum' : 'الحد الأقصى'}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="filters-input"
                  placeholder={en ? 'Any price' : 'أي سعر'}
                  value={draft.maxPrice}
                  onChange={(e) => set({ maxPrice: e.target.value })}
                  aria-label={en ? 'Maximum price' : 'الحد الأقصى للسعر'}
                />
              </label>
            </div>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">{en ? 'Area' : 'المساحة'}</h3>
            <label className="filters-field">
              <span className="filters-field-label">{en ? 'Minimum area (m²)' : 'الحد الأدنى للمساحة (م²)'}</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder={en ? 'Example: 50' : 'مثال: 50'}
                value={draft.minArea}
                onChange={(e) => set({ minArea: e.target.value })}
                aria-label={en ? 'Minimum area in square metres' : 'الحد الأدنى للمساحة بالمتر المربع'}
              />
            </label>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">
              {en ? 'Minimum location score' : 'درجة الموقع الدنيا'}: <span className="filters-slider-value">{draft.minLocationScore}</span>
            </h3>
            <input
              type="range"
              className="filters-slider"
              min={0}
              max={100}
              step={5}
              value={draft.minLocationScore}
              onChange={(e) => set({ minLocationScore: Number(e.target.value) })}
              aria-label={en ? 'Minimum location score' : 'درجة الموقع الدنيا'}
            />
            <div className="filters-slider-scale" aria-hidden="true">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">{t('deposit')}</h3>
            <label className="filters-field">
              <span className="filters-field-label">{en ? 'Maximum deposit months' : 'الحد الأقصى لشهور التأمين'}</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder={en ? 'Example: 2' : 'مثال: 2'}
                value={draft.maxDepositMonths}
                onChange={(e) => set({ maxDepositMonths: e.target.value })}
                aria-label={en ? 'Maximum deposit months' : 'الحد الأقصى لشهور التأمين'}
              />
            </label>
          </section>
        </div>

        <div className="filters-foot">
          <button type="button" className="filters-clear-btn" onClick={clear}>
            {en ? 'Clear all' : 'مسح الكل'}
          </button>
          <button
            type="button"
            className="filters-apply-btn"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {en ? `Show ${count} places` : `عرض ${count} مكان`}
          </button>
        </div>
      </div>
    </div>
  );
}
