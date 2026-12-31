import { lazy, Suspense, useEffect, useState } from 'react';
import type { Listing } from '../data/listings';
import {
  CHIP_DEFS,
  isChipActive,
  type FilterState,
  type SortKey,
} from '../data/searchFilters';
import SearchSelects, { type SelectProps } from './SearchSelects';
import ListingCard from './ListingCard';
import FiltersPanel from './FiltersPanel';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

const MapPanel = lazy(() => import('./MapPanel'));

const CHIP_EN: Record<string, string> = {
  all: 'All',
  shop: 'Shops',
  garage: 'Garages',
  verified: 'Visit verified',
  quality85: 'Place score 85+',
  outdoor: 'Outdoor seating',
  roller: 'Roller shutter',
  access24: '24h access',
  cameras: 'Cameras',
};

interface Props extends SelectProps {
  query: string;
  onQueryChange: (value: string) => void;
  chips: string[];
  onChipClick: (key: string) => void;
  filters: FilterState;
  onApplyFilters: (filters: FilterState) => void;
  onClearAll: () => void;
  countFor: (draft: FilterState) => number;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  mapOpen: boolean;
  onMapOpenChange: (open: boolean) => void;
  listings: Listing[];
  favourites: string[];
  onToggleFavourite: (id: string) => void;
  onOpen: (listing: Listing) => void;
  onSaveAlert: () => void;
}

export default function ResultsPage({
  query,
  onQueryChange,
  chips,
  onChipClick,
  filters,
  onApplyFilters,
  onClearAll,
  countFor,
  sort,
  onSortChange,
  mapOpen,
  onMapOpenChange,
  listings,
  favourites,
  onToggleFavourite,
  onOpen,
  onSaveAlert,
  ...selects
}: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [panelOpen, setPanelOpen] = useState(false);
  useEffect(() => {
    if (!mapOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMapOpenChange(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mapOpen, onMapOpenChange]);

  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [lastClickedId, setLastClickedId] = useState<string | null>(null);

  const handleMarkerClick = (listing: Listing) => {
    if (lastClickedId === listing.id) {
      onOpen(listing);
      return;
    }
    setLastClickedId(listing.id);
    setHighlightedId(listing.id);
    const card =
      document.getElementById(`sheet-card-${listing.id}`) ??
      document.getElementById(`result-card-${listing.id}`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  };

  const grid = (
    <div className="results-grid">
      {listings.map((listing) => (
        <div
          key={listing.id}
          id={`result-card-${listing.id}`}
          className={`result-card-wrap ${highlightedId === listing.id ? 'is-highlighted' : ''}`}
          onMouseEnter={() => setHighlightedId(listing.id)}
          onMouseLeave={() => setHighlightedId(null)}
        >
          <ListingCard
            listing={listing}
            favourite={favourites.includes(listing.id)}
            onToggleFavourite={onToggleFavourite}
            onOpen={onOpen}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className="results-page">
      <div className="results-container">
        <div className="results-topbar">
          <div className="results-pill" role="search">
            <label className="search-segment">
              <span className="search-segment-label">{t('homeSearchLabel')}</span>
              <input
                className="search-input"
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder={en ? 'All areas' : 'كل المناطق'}
                aria-label={en ? 'Search area' : 'منطقة البحث'}
              />
            </label>
            <SearchSelects {...selects} />
          </div>

          <button
            type="button"
            className="results-filter-btn"
            onClick={() => setPanelOpen(true)}
            aria-label={t('filters')}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4" />
              <circle cx="16" cy="6" r="2" />
              <circle cx="10" cy="12" r="2" />
              <circle cx="18" cy="18" r="2" />
            </svg>
          </button>
        </div>

        <h1 className="results-heading">{listings.length} {t('resultsAvailable')}</h1>

        <div className="filter-chips-row" role="group" aria-label={en ? 'Quick filters' : 'فلاتر سريعة'}>
          {CHIP_DEFS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={`filter-chip ${isChipActive(chip.key, selects.tab, chips) ? 'is-active' : ''}`}
              onClick={() => onChipClick(chip.key)}
              aria-pressed={isChipActive(chip.key, selects.tab, chips)}
            >
              {en ? CHIP_EN[chip.key] ?? chip.label : chip.label}
            </button>
          ))}
        </div>

        <div className="results-toolbar">
          <label className="results-sort">
            <span>{t('sortBy')}</span>
            <select
              className="results-sort-select"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              aria-label={en ? 'Sort results' : 'ترتيب النتائج'}
            >
              <option value="relevance">{t('sortRelevant')}</option>
              <option value="cheapest">{t('sortCheapest')}</option>
              <option value="expensive">{t('sortExpensive')}</option>
              <option value="largest">{t('sortLargest')}</option>
            </select>
          </label>

          <div className="results-toolbar-actions">
            <button type="button" className="results-save-alert-btn" onClick={onSaveAlert}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" />
              </svg>
              {t('saveSearchAlert')}
            </button>
            <button
              type="button"
              className={`results-map-toggle ${mapOpen ? 'is-active' : ''}`}
              onClick={() => onMapOpenChange(!mapOpen)}
              aria-pressed={mapOpen}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14" />
              </svg>
              {t('map')}
            </button>
          </div>
        </div>

        {listings.length === 0 ? (
          <div className="results-empty">
            <EmptyState kind="search" />
            <p className="results-empty-title">{t('noMatching')}</p>
            <button type="button" className="favorites-primary-btn" onClick={onClearAll}>
              {t('clearFilters')}
            </button>
          </div>
        ) : mapOpen ? (
          <div className="results-split">
            <div className="results-split-grid">{grid}</div>
            <div className="results-split-map">
              <Suspense fallback={<div style={{ minHeight: '60vh' }} aria-hidden="true" />}>
                <MapPanel
                  listings={listings}
                  highlightedId={highlightedId}
                  onMarkerClick={handleMarkerClick}
                  onMarkerHover={setHighlightedId}
                />
              </Suspense>
            </div>
          </div>
        ) : (
          grid
        )}
      </div>

      {mapOpen && (
        <div className="map-sheet" role="dialog" aria-label={t('map')}>
          <div className="map-sheet-head">
            <button type="button" className="map-sheet-close" onClick={() => onMapOpenChange(false)} aria-label={en ? 'Close map' : 'إغلاق الخريطة'}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <span className="map-sheet-title">{t('map')}</span>
            <span className="map-sheet-count">{listings.length} {t('resultsAvailable')}</span>
          </div>
          <div className="map-sheet-map">
            <Suspense fallback={<div style={{ minHeight: '60vh' }} aria-hidden="true" />}>
              <MapPanel
                listings={listings}
                highlightedId={highlightedId}
                onMarkerClick={handleMarkerClick}
                onMarkerHover={setHighlightedId}
              />
            </Suspense>
          </div>
          <div className="map-sheet-cards">
            {listings.map((listing) => (
              <div
                key={listing.id}
                id={`sheet-card-${listing.id}`}
                className={`result-card-wrap ${highlightedId === listing.id ? 'is-highlighted' : ''}`}
                onMouseEnter={() => setHighlightedId(listing.id)}
                onMouseLeave={() => setHighlightedId(null)}
              >
                <ListingCard
                  listing={listing}
                  favourite={favourites.includes(listing.id)}
                  onToggleFavourite={onToggleFavourite}
                  onOpen={onOpen}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <FiltersPanel
        open={panelOpen}
        applied={filters}
        onClose={() => setPanelOpen(false)}
        onApply={onApplyFilters}
        onClearAll={onClearAll}
        countFor={countFor}
      />
    </div>
  );
}
