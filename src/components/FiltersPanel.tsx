import { useEffect, useState } from 'react';
import { EMPTY_FILTERS, type FilterState } from '../data/searchFilters';

interface Props {
  open: boolean;
  applied: FilterState;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  onClearAll: () => void;
  countFor: (draft: FilterState) => number;
}

export default function FiltersPanel({ open, applied, onClose, onApply, onClearAll, countFor }: Props) {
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
        aria-label="الفلاتر"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="filters-head">
          <h2 className="filters-title">الفلاتر</h2>
          <button type="button" className="filters-close" onClick={onClose} aria-label="إغلاق">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div className="filters-body">
          <section className="filters-section">
            <h3 className="filters-section-title">نطاق السعر (الإيجار الشهري بالجنيه)</h3>
            <div className="filters-price-row">
              <label className="filters-field">
                <span className="filters-field-label">الحد الأدنى</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="filters-input"
                  placeholder="أي سعر"
                  value={draft.minPrice}
                  onChange={(e) => set({ minPrice: e.target.value })}
                  aria-label="الحد الأدنى للسعر"
                />
              </label>
              <label className="filters-field">
                <span className="filters-field-label">الحد الأقصى</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="filters-input"
                  placeholder="أي سعر"
                  value={draft.maxPrice}
                  onChange={(e) => set({ maxPrice: e.target.value })}
                  aria-label="الحد الأقصى للسعر"
                />
              </label>
            </div>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">المساحة</h3>
            <label className="filters-field">
              <span className="filters-field-label">الحد الأدنى للمساحة (م²)</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="مثال: 50"
                value={draft.minArea}
                onChange={(e) => set({ minArea: e.target.value })}
                aria-label="الحد الأدنى للمساحة بالمتر المربع"
              />
            </label>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">
              درجة الموقع الدنيا: <span className="filters-slider-value">{draft.minLocationScore}</span>
            </h3>
            <input
              type="range"
              className="filters-slider"
              min={0}
              max={100}
              step={5}
              value={draft.minLocationScore}
              onChange={(e) => set({ minLocationScore: Number(e.target.value) })}
              aria-label="درجة الموقع الدنيا"
            />
            <div className="filters-slider-scale" aria-hidden="true">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </section>

          <section className="filters-section">
            <h3 className="filters-section-title">التأمين</h3>
            <label className="filters-field">
              <span className="filters-field-label">الحد الأقصى لشهور التأمين</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="مثال: 2"
                value={draft.maxDepositMonths}
                onChange={(e) => set({ maxDepositMonths: e.target.value })}
                aria-label="الحد الأقصى لشهور التأمين"
              />
            </label>
          </section>
        </div>

        <div className="filters-foot">
          <button type="button" className="filters-clear-btn" onClick={clear}>
            مسح الكل
          </button>
          <button
            type="button"
            className="filters-apply-btn"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            عرض {count} مكان
          </button>
        </div>
      </div>
    </div>
  );
}
