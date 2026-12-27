import { useEffect, useState } from 'react';
import { useLang } from '../data/i18n';

interface Props {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch?: () => void;
}

export default function SearchBar({ query, onQueryChange, onSubmitSearch }: Props) {
  const { t } = useLang();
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
          <span className="search-segment-label">{t('homeSearchLabel')}</span>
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
            placeholder={compact ? t('homeSearchPlaceholderShort') : t('homeSearchPlaceholder')}
            aria-label={compact ? t('homeSearchPlaceholderShort') : t('homeSearchPlaceholder')}
          />
        </label>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-segment">
          <span className="search-segment-label">{t('searchTypeLabel')}</span>
          <span className="search-segment-text">
            <span className="search-full">{t('searchTypeText')}</span>
            <span className="search-short">{t('searchTypeTextShort')}</span>
          </span>
        </div>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-segment">
          <span className="search-segment-label">{t('budget')}</span>
          <span className="search-segment-text">
            <span className="search-full">{t('budgetText')}</span>
            <span className="search-short">{t('budgetTextShort')}</span>
          </span>
        </div>
        <button type="submit" className="search-orb" aria-label={t('search')}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2.2" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 21 21" />
          </svg>
        </button>
      </form>
    </div>
  );
}
