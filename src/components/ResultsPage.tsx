import { useEffect, useState } from 'react';
import type { Listing } from '../data/listings';
import {
  CHIP_DEFS,
  isChipActive,
  type FilterState,
  type ResultsTab,
  type SortKey,
} from '../data/searchFilters';
import ListingCard from './ListingCard';
import FiltersPanel from './FiltersPanel';
import MapPanel from './MapPanel';
import EmptyState from './EmptyState';

interface Props {
  query: string;
  onQueryChange: (value: string) => void;
  tab: ResultsTab;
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
  tab,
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
}: Props) {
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

  const typeText = tab === 'shop' ? 'محلات' : tab === 'garage' ? 'جراجات' : 'محل أو جراج';
  const budgetText =
    filters.minPrice || filters.maxPrice
      ? `${filters.minPrice || '…'} – ${filters.maxPrice || '…'} ج`
      : 'أي ميزانية';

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
              <span className="search-segment-label">فين؟</span>
              <input
                className="search-input"
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="كل المناطق"
                aria-label="منطقة البحث"
              />
            </label>
            <div className="search-divider" aria-hidden="true" />
            <div className="search-segment">
              <span className="search-segment-label">النوع والنشاط</span>
              <span className="search-segment-text">{typeText}</span>
            </div>
            <div className="search-divider" aria-hidden="true" />
            <div className="search-segment">
              <span className="search-segment-label">الميزانية</span>
              <span className="search-segment-text">{budgetText}</span>
            </div>
          </div>

          <button
            type="button"
            className="results-filter-btn"
            onClick={() => setPanelOpen(true)}
            aria-label="الفلاتر"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4" />
              <circle cx="16" cy="6" r="2" />
              <circle cx="10" cy="12" r="2" />
              <circle cx="18" cy="18" r="2" />
            </svg>
          </button>
        </div>

        <h1 className="results-heading">{listings.length} مكان متاح</h1>

        <div className="filter-chips-row" role="group" aria-label="فلاتر سريعة">
          {CHIP_DEFS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={`filter-chip ${isChipActive(chip.key, tab, chips) ? 'is-active' : ''}`}
              onClick={() => onChipClick(chip.key)}
              aria-pressed={isChipActive(chip.key, tab, chips)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="results-toolbar">
          <label className="results-sort">
            <span>الترتيب:</span>
            <select
              className="results-sort-select"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              aria-label="ترتيب النتائج"
            >
              <option value="relevance">الأنسب</option>
              <option value="cheapest">الأرخص</option>
              <option value="expensive">الأغلى</option>
              <option value="largest">الأكبر مساحة</option>
            </select>
          </label>

          <div className="results-toolbar-actions">
            <button type="button" className="results-save-alert-btn" onClick={onSaveAlert}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" />
              </svg>
              حفظ البحث ده كتنبيه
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
              الخريطة
            </button>
          </div>
        </div>

        {listings.length === 0 ? (
          <div className="results-empty">
            <EmptyState kind="search" />
            <p className="results-empty-title">مفيش أماكن مطابقة</p>
            <button type="button" className="favorites-primary-btn" onClick={onClearAll}>
              امسح الفلاتر
            </button>
          </div>
        ) : mapOpen ? (
          <div className="results-split">
            <div className="results-split-grid">{grid}</div>
            <div className="results-split-map">
              <MapPanel
                listings={listings}
                highlightedId={highlightedId}
                onMarkerClick={handleMarkerClick}
                onMarkerHover={setHighlightedId}
              />
            </div>
          </div>
        ) : (
          grid
        )}
      </div>

      {mapOpen && (
        <div className="map-sheet" role="dialog" aria-label="الخريطة">
          <div className="map-sheet-head">
            <button type="button" className="map-sheet-close" onClick={() => onMapOpenChange(false)} aria-label="إغلاق الخريطة">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <span className="map-sheet-title">الخريطة</span>
            <span className="map-sheet-count">{listings.length} مكان</span>
          </div>
          <div className="map-sheet-map">
            <MapPanel
              listings={listings}
              highlightedId={highlightedId}
              onMarkerClick={handleMarkerClick}
              onMarkerHover={setHighlightedId}
            />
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
