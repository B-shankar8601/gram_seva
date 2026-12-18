import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, MapPin } from 'lucide-react';

interface MapViewProps {
  latitude: number | null;
  longitude: number | null;
  label?: string;
  height?: string;
  interactive?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: [number, number] = [15.8497, 74.4977];

export const MapView: React.FC<MapViewProps> = ({
  latitude,
  longitude,
  label = 'Reported Issue Location',
  height = '240px',
  interactive = false,
  onSelectLocation,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const hasCoords =
    latitude !== null &&
    longitude !== null &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const center: [number, number] = hasCoords
    ? [latitude as number, longitude as number]
    : DEFAULT_CENTER;

  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(containerRef.current, {
        center,
        zoom: hasCoords ? 15 : 13,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      if (interactive && onSelectLocation) {
        map.on('click', (e: L.LeafletMouseEvent) => {
          onSelectLocation(
            Number(e.latlng.lat.toFixed(6)),
            Number(e.latlng.lng.toFixed(6))
          );
        });
      }

      mapRef.current = map;
    }

    const map = mapRef.current;

    const pinIcon = L.divIcon({
      className: 'custom-gov-pin',
      html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#15803D;border:3px solid #FFFFFF;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });

    if (hasCoords) {
      if (markerRef.current) {
        markerRef.current.setLatLng(center);
      } else {
        markerRef.current = L.marker(center, { icon: pinIcon }).addTo(map);
      }
      markerRef.current.bindPopup(label).openPopup();
      map.setView(center, 15);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {};
  }, [latitude, longitude, label, interactive, hasCoords, onSelectLocation]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${latitude},${longitude}`
    : null;

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        style={{ height }}
        className="w-full rounded-xl border border-slate-200 bg-slate-100 overflow-hidden shadow-inner"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-gov-green" />
          {hasCoords
            ? `GPS: ${latitude?.toFixed(6)}, ${longitude?.toFixed(6)}`
            : interactive
            ? 'Click on the map or use "Capture GPS" to set location'
            : 'GPS coordinates were not provided for this complaint'}
        </span>
        {googleMapsUrl && (
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-gov-blue hover:text-gov-green transition"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};
