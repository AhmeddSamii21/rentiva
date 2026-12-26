import { formatNumber, type Listing } from '../data/listings';

interface Props {
  listings: Listing[];
  highlightedId: string | null;
  onMarkerClick: (listing: Listing) => void;
  onMarkerHover: (id: string | null) => void;
}

export default function MapPanel({ listings, highlightedId, onMarkerClick, onMarkerHover }: Props) {
  return (
    <div className="map-panel">
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="map-svg" aria-hidden="true" focusable="false">
        <rect width="800" height="600" className="map-bg" />
        {/* blocks */}
        <rect x="40" y="36" width="150" height="110" rx="10" className="map-block" />
        <rect x="230" y="30" width="170" height="120" rx="10" className="map-block-alt" />
        <rect x="440" y="40" width="150" height="100" rx="10" className="map-block" />
        <rect x="630" y="30" width="140" height="120" rx="10" className="map-block-alt" />
        <rect x="50" y="190" width="160" height="120" rx="10" className="map-block-alt" />
        <rect x="255" y="195" width="150" height="105" rx="10" className="map-block" />
        <rect x="610" y="195" width="160" height="115" rx="10" className="map-block" />
        <rect x="45" y="355" width="155" height="110" rx="10" className="map-block" />
        <rect x="245" y="345" width="165" height="120" rx="10" className="map-block-alt" />
        <rect x="455" y="350" width="150" height="110" rx="10" className="map-block" />
        <rect x="650" y="355" width="130" height="105" rx="10" className="map-block-alt" />
        <rect x="60" y="505" width="180" height="70" rx="10" className="map-block-alt" />
        <rect x="330" y="500" width="170" height="75" rx="10" className="map-block" />
        <rect x="590" y="505" width="170" height="70" rx="10" className="map-block" />
        {/* park */}
        <ellipse cx="520" cy="170" rx="62" ry="34" className="map-park" />
        <ellipse cx="150" cy="485" rx="54" ry="26" className="map-park" />
        {/* streets */}
        <path d="M0 168 H800" className="map-street" />
        <path d="M0 330 H800" className="map-street" />
        <path d="M0 488 H800" className="map-street" />
        <path d="M212 0 V600" className="map-street" />
        <path d="M420 0 V600" className="map-street-main" />
        <path d="M610 0 V600" className="map-street" />
        <path d="M0 250 C 220 290, 420 210, 800 255" className="map-street-thin" />
        <path d="M120 0 C 180 220, 90 420, 170 600" className="map-street-thin" />
      </svg>

      <div className="map-label map-label-a">6 أكتوبر</div>
      <div className="map-label map-label-b">الشيخ زايد</div>
      <div className="map-label map-label-c">التجمع الخامس</div>

      <div className="map-markers">
        {listings.map((listing) => (
          <button
            key={listing.id}
            type="button"
            className={`map-marker ${highlightedId === listing.id ? 'is-highlighted' : ''}`}
            style={{ insetInlineStart: `${listing.coords.x}%`, top: `${listing.coords.y}%` }}
            onClick={() => onMarkerClick(listing)}
            onMouseEnter={() => onMarkerHover(listing.id)}
            onMouseLeave={() => onMarkerHover(null)}
            aria-label={`${listing.title} — ${formatNumber(listing.monthlyRent)} ج`}
          >
            {formatNumber(listing.monthlyRent)} ج
          </button>
        ))}
      </div>
    </div>
  );
}
