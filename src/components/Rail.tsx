import { useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
}

export default function Rail({ title, children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'next' | 'prev') => {
    const el = trackRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: direction === 'next' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <section className="rail">
      <div className="rail-head">
        <h2 className="rail-title">
          <span className="rail-title-text">{title}</span>
          <span className="rail-title-arrow" aria-hidden="true">←</span>
        </h2>
        <div className="rail-controls">
          <button type="button" className="rail-arrow" onClick={() => scroll('prev')} aria-label="السابق">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button type="button" className="rail-arrow" onClick={() => scroll('next')} aria-label="التالي">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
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
