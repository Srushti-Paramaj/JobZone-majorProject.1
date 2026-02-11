import React, { useLayoutEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface MapWrapperProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  className?: string;
  onMapClick?: (lat: number, lng: number) => void;
  showMarker?: boolean;
  markerTitle?: string;
  markerDescription?: string;
}

export const MapWrapper: React.FC<MapWrapperProps> = ({
  latitude,
  longitude,
  zoom = 15,
  className = "h-64 w-full rounded-lg",
  onMapClick,
  showMarker = true,
  markerTitle = "Location",
  markerDescription
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const isInitializedRef = useRef(false);

  const initializeMap = useCallback(() => {
    if (!mapContainerRef.current || isInitializedRef.current) return;

    try {
      // Create the map
      mapRef.current = L.map(mapContainerRef.current, {
        center: [latitude, longitude],
        zoom: zoom,
        zoomControl: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        dragging: true,
        touchZoom: true
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);

      // Add marker if needed
      if (showMarker) {
        markerRef.current = L.marker([latitude, longitude]).addTo(mapRef.current);
        
        if (markerTitle || markerDescription) {
          const popupContent = `
            <div>
              ${markerTitle ? `<strong>${markerTitle}</strong>` : ''}
              ${markerDescription ? `<br/>${markerDescription}` : ''}
            </div>
          `;
          markerRef.current.bindPopup(popupContent);
        }
      }

      // Add click handler if provided
      if (onMapClick) {
        mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
          onMapClick(e.latlng.lat, e.latlng.lng);
        });
      }

      isInitializedRef.current = true;
    } catch (error) {
      console.error('Error initializing map:', error);
    }
  }, [latitude, longitude, zoom, onMapClick, showMarker, markerTitle, markerDescription]);

  const cleanupMap = useCallback(() => {
    if (mapRef.current) {
      try {
        mapRef.current.remove();
      } catch (error) {
        console.error('Error cleaning up map:', error);
      }
      mapRef.current = null;
      markerRef.current = null;
      isInitializedRef.current = false;
    }
  }, []);

  useLayoutEffect(() => {
    // Initialize map after DOM is ready
    const timer = setTimeout(initializeMap, 0);
    
    return () => {
      clearTimeout(timer);
      cleanupMap();
    };
  }, [initializeMap, cleanupMap]);

  // Update map center and marker when coordinates change
  useLayoutEffect(() => {
    if (mapRef.current && isInitializedRef.current) {
      const newLatLng = L.latLng(latitude, longitude);
      mapRef.current.setView(newLatLng, zoom);
      
      if (markerRef.current && showMarker) {
        markerRef.current.setLatLng(newLatLng);
      }
    }
  }, [latitude, longitude, zoom, showMarker]);

  return (
    <div className="map-container-isolated">
      <div ref={mapContainerRef} className={className} />
    </div>
  );
};