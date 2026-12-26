import { useEffect, useState } from 'react';

interface Props {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch?: () => void;
}

export default function SearchBar({ query, onQueryChange, onSubmitSearch }: Props) {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return (
    <div className="search-wrap">
      <form
        className="search-pill"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitSearch?.();
        }}
      >
        <label className="search-segment">
          <span className="search-segment-label">فين؟</span>
          <input
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSubmitSearch?.();
              }
            }}
            placeholder={compact ? 'منطقة؟' : 'دوّر على منطقة'}
            aria-label={compact ? 'منطقة؟' : 'دوّر على منطقة'}
          />
        </label>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-segment">
          <span className="search-segment-label">النوع والنشاط</span>
          <span className="search-segment-text">
            <span className="search-full">محل كافيه، جراج ورشة</span>
            <span className="search-short">محل أو جراج</span>
          </span>
        </div>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-segment">
          <span className="search-segment-label">الميزانية</span>
          <span className="search-segment-text">
            <span className="search-full">الإيجار الشهري</span>
            <span className="search-short">شهرياً</span>
          </span>
        </div>
        <button type="submit" className="search-orb" aria-label="ابحث">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2.2" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 21 21" />
          </svg>
        </button>
      </form>
    </div>
  );
}
