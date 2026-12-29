import { useRef, type ReactNode } from 'react';
import { useLang } from '../data/i18n';

interface Props {
  title: string;
  children: ReactNode;
}

export default function Rail({ title, children }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'next' | 'prev') => {
    const el = trackRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    // LTR: Next (›) scrolls forward (+), Previous (‹) backward (−). RTL keeps the reverse signs.
    const forward = en ? 1 : -1;
    el.scrollBy({ left: direction === 'next' ? forward * amount : -forward * amount, behavior: 'smooth' });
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
              <path d={en ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
            </svg>
          </button>
          <button type="button" className="rail-arrow" onClick={() => scroll('next')} aria-label={t('next')}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={en ? 'M9 5l7 7-7 7' : 'M15 5l-7 7'} />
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
