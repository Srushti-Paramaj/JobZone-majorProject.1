import React from 'react';
import { MapWrapper } from './MapWrapper';

interface TaskLocationMapProps {
  latitude: number;
  longitude: number;
  address: string;
  title?: string;
  className?: string;
}

export const TaskLocationMap: React.FC<TaskLocationMapProps> = ({
  latitude,
  longitude,
  address,
  title = "Task Location",
  className = "h-64 w-full rounded-lg"
}) => {
  return (
    <MapWrapper
      latitude={latitude}
      longitude={longitude}
      zoom={15}
      className={className}
      showMarker={true}
      markerTitle={title}
      markerDescription={address}
    />
  );
};