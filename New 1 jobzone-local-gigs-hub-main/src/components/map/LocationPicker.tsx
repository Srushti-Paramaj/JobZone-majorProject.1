import React, { useState, useCallback } from 'react';
import { MapPin, Search, Loader2 } from 'lucide-react';
import { MapWrapper } from './MapWrapper';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  onLocationSelect: (lat: number, lng: number, address?: string) => void;
  className?: string;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  latitude,
  longitude,
  onLocationSelect,
  className = "h-64 w-full rounded-lg"
}) => {
  const [showMap, setShowMap] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  
  // Default to Jaipur coordinates
  const defaultCenter: [number, number] = [26.9124, 75.7873];
  const currentLat = latitude || defaultCenter[0];
  const currentLng = longitude || defaultCenter[1];

  const handleLocationDetect = useCallback(() => {
    setIsDetecting(true);
    setSearchError(null);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          
          // Reverse geocode to get address
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await response.json();
            const address = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            onLocationSelect(lat, lng, address);
          } catch {
            onLocationSelect(lat, lng, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          }
          
          setShowMap(true);
          setIsDetecting(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setSearchError("Could not detect location. Please search manually.");
          setShowMap(true);
          setIsDetecting(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setSearchError("Geolocation not supported. Please search manually.");
      setShowMap(true);
      setIsDetecting(false);
    }
  }, [onLocationSelect]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setSearchError(null);
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        const address = result.display_name;
        
        onLocationSelect(lat, lng, address);
        setShowMap(true);
      } else {
        setSearchError("Location not found. Try a different search term.");
      }
    } catch (error) {
      console.error("Error searching location:", error);
      setSearchError("Search failed. Please try again.");
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, onLocationSelect]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleMapClick = useCallback(async (lat: number, lng: number) => {
    // Reverse geocode to get address
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      const address = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      onLocationSelect(lat, lng, address);
    } catch {
      onLocationSelect(lat, lng, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }
  }, [onLocationSelect]);

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Search for a location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="pr-10"
          />
        </div>
        <Button
          type="button"
          onClick={handleSearch}
          disabled={isSearching || !searchQuery.trim()}
          variant="secondary"
          size="icon"
        >
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </Button>
        <Button
          type="button"
          onClick={handleLocationDetect}
          disabled={isDetecting}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isDetecting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Detect</span>
        </Button>
      </div>

      {searchError && (
        <p className="text-sm text-destructive">{searchError}</p>
      )}

      {!showMap ? (
        <div className="text-center py-6 border-2 border-dashed border-border rounded-lg">
          <MapPin className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            Search for a location or click "Detect" to use your current location
          </p>
        </div>
      ) : (
        <>
          <MapWrapper
            latitude={currentLat}
            longitude={currentLng}
            zoom={15}
            className={className}
            onMapClick={handleMapClick}
            showMarker={latitude !== null && longitude !== null}
            markerTitle="Selected Location"
            markerDescription="Click anywhere on the map to change location"
          />
          <p className="text-xs text-muted-foreground">
            Click anywhere on the map to set the task location
          </p>
        </>
      )}
    </div>
  );
};
