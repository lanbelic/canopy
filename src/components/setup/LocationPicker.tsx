import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';

interface LeafletDefaultIconPrototype extends L.Icon.Default {
  _getIconUrl?: unknown;
}

// Fix broken default marker icons when bundled by Vite
delete (L.Icon.Default.prototype as LeafletDefaultIconPrototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
});

interface Location {
  lat: number;
  lng: number;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  value: Location | null;
  onChange: (loc: Location) => void;
}

export function LocationPicker({ value, onChange }: Props) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const initialValueRef = useRef(value);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [confirmed, setConfirmed] = useState<Location | null>(value);

  const placeMarker = useCallback((loc: Location, map: L.Map) => {
    if (markerRef.current) {
      markerRef.current.setLatLng([loc.lat, loc.lng]);
    } else {
      markerRef.current = L.marker([loc.lat, loc.lng]).addTo(map);
    }
    setConfirmed(loc);
    onChange(loc);
  }, [onChange]);

  // Init map once
  useEffect(() => {
    const div = mapDivRef.current;
    if (!div || mapRef.current) return;

    const initialLat = initialValueRef.current?.lat ?? 52.37;
    const initialLng = initialValueRef.current?.lng ?? 4.9;

    const map = L.map(div, { zoomControl: true }).setView([initialLat, initialLng], 13);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    if (initialValueRef.current) {
      markerRef.current = L.marker([initialValueRef.current.lat, initialValueRef.current.lng]).addTo(map);
    }

    map.on('click', (e: L.LeafletMouseEvent) => {
      const loc: Location = {
        lat: Math.round(e.latlng.lat * 100000) / 100000,
        lng: Math.round(e.latlng.lng * 100000) / 100000,
      };
      placeMarker(loc, map);
    });

    // Force size recalculation after mount
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [placeMarker]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`;
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en', 'User-Agent': 'Canopy/1.0' },
      });
      const data: NominatimResult[] = await res.json();
      setResults(data);
    } catch {
      // Silently fail — user can still click the map
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = (result: NominatimResult) => {
    const loc: Location = {
      lat: Math.round(parseFloat(result.lat) * 100000) / 100000,
      lng: Math.round(parseFloat(result.lon) * 100000) / 100000,
    };
    const map = mapRef.current;
    if (map) {
      map.setView([loc.lat, loc.lng], 16);
      placeMarker(loc, map);
    }
    setResults([]);
    setQuery(result.display_name.split(',').slice(0, 2).join(','));
  };

  return (
    <div className="space-y-2">
      {/* Address search — z-10 keeps dropdown above the Leaflet map */}
      <div className="relative z-10">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search address or city..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {searching ? '...' : '🔍'}
          </button>
        </div>

        {/* Dropdown results */}
        {results.length > 0 && (
          <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
            {results.map((r) => (
              <button
                key={r.place_id}
                onClick={() => handleSelectResult(r)}
                className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-green-50 border-b border-gray-100 last:border-0 transition-colors"
              >
                {r.display_name}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400">
        Search for your address, or click directly on the map to pin your garden location.
      </p>

      {/* Map — z-index:1 + position:relative creates a stacking context that
          keeps Leaflet's internal z-indices (200+) below the search dropdown */}
      <div
        ref={mapDivRef}
        className="rounded-lg border border-gray-200 overflow-hidden"
        style={{ height: 260, position: 'relative', zIndex: 1 }}
      />

      {/* Confirmed coords */}
      {confirmed && (
        <div className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-3 py-1.5 rounded-lg">
          <span>📍</span>
          <span>{confirmed.lat.toFixed(5)}°N, {confirmed.lng.toFixed(5)}°E</span>
          <span className="ml-auto text-green-500">✓ Location set</span>
        </div>
      )}
    </div>
  );
}
