import { useRef, type ReactNode } from 'react';
import { useLang } from '../data/i18n';

interface Props {
  title: string;
  children: ReactNode;
}

export default function Rail({ title, children }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const isRtl = lang === 'ar';
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'next' | 'prev') => {
    const el = trackRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    // LTR: Next scrolls forward (+), Previous scrolls backward (−). 
    // RTL: Next scrolls backward (−), Previous scrolls forward (+).
    // In RTL Arabic, the "next" button on the left shows ‫ and advances to the next item;
    // the "previous" button on the right shows › and returns.
    const scrollAmount = isRtl ? (direction === 'next' ? -amount : amount) : (direction === 'next' ? amount : -amount);
    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <section className="rail">
      <div className="rail-head">
        <h2 className="rail-title">
          <span className="rail-title-text">{title}</span>
          <span className="rail-title-arrow" aria-hidden="true">{en ? '→' : '←'}</span>
        </h2>
        <div className="rail-controls">
          <button type="button" className="rail-arrow" onClick={() => scroll('prev')} aria-label={t('previous')}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={isRtl ? 'M15 5l7 7-7 7' : en ? 'M15 5l-7 7 7 7' : 'M15 5l-7 7 7 7'} />
            </svg>
          </button>
          <button type="button" className="rail-arrow" onClick={() => scroll('next')} aria-label={t('next')}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={isRtl ? 'M9 5l-7 7 7 7' : en ? 'M9 5l7 7-7 7' : 'M9 5l7 7-7 7'} />
            </svg>
          </button>
        </div>
      </div>
      <div className="rail-track" ref={trackRef}>
        {children}
      </div>
    </section>
  );
}
