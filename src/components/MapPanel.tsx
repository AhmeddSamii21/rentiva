import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatNumber, type Listing } from '../data/listings';
import { hashOf } from '../data/searchFilters';
import { useLang } from '../data/i18n';

interface Props {
  listings: Listing[];
  highlightedId: string | null;
  onMarkerClick: (listing: Listing) => void;
  onMarkerHover: (id: string | null) => void;
}

/** Approximate area centres: listings have no real address yet. */
const CENTRES: Record<string, [number, number]> = {
  '6 أكتوبر': [29.9726, 30.9443],
  'الشيخ زايد': [30.0392, 30.9855],
  'التجمع الخامس': [30.0074, 31.4913],
  'مدينة نصر': [30.0561, 31.33],
};

function positionOf(listing: Listing): [number, number] {
  const [lat, lng] = CENTRES[listing.city] ?? CENTRES['6 أكتوبر'];
  const seed = hashOf(listing.id);
  return [lat + ((seed % 17) - 8) * 0.0018, lng + (((seed * 7) % 19) - 9) * 0.0018];
}

export default function MapPanel({ listings, highlightedId, onMarkerClick, onMarkerHover }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef(new Map<string, L.Marker>());
  const handlers = useRef({ onMarkerClick, onMarkerHover });
  useEffect(() => {
    handlers.current = { onMarkerClick, onMarkerHover };
  });

  useEffect(() => {
    if (!boxRef.current) return;
    const map = L.map(boxRef.current).setView(CENTRES['6 أكتوبر'], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    // The panel can be hidden or resized (mobile sheet vs. desktop split).
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(boxRef.current);
    mapRef.current = map;
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const ids = listings.map((l) => l.id).join(',');
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = markersRef.current;
    for (const listing of listings) {
      const marker = L.marker(positionOf(listing), {
        icon: L.divIcon({ className: 'map-pin', html: `<span>${en ? `EGP ${formatNumber(listing.monthlyRent)}` : `${formatNumber(listing.monthlyRent)} ج`}</span>`, iconSize: [0, 0] }),
        title: listing.title,
      }).addTo(map);
      marker.on('click', () => handlers.current.onMarkerClick(listing));
      marker.on('mouseover', () => handlers.current.onMarkerHover(listing.id));
      marker.on('mouseout', () => handlers.current.onMarkerHover(null));
      markers.set(listing.id, marker);
    }
    if (listings.length > 0) map.fitBounds(L.latLngBounds(listings.map(positionOf)), { padding: [40, 40], maxZoom: 14 });
    return () => {
      markers.forEach((marker) => marker.remove());
      markers.clear();
    };
    // Rebuild only when the set of results changes.
  }, [ids, en]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      marker.getElement()?.classList.toggle('is-highlighted', id === highlightedId);
      marker.setZIndexOffset(id === highlightedId ? 1000 : 0);
    });
  }, [highlightedId, ids]);

  return (
    <div className="map-panel">
      <div ref={boxRef} className="map-canvas" dir="ltr" />
      <p className="map-note">{en ? 'Locations are approximate, at area level' : 'المواقع تقريبية على مستوى المنطقة'}</p>
    </div>
  );
}
