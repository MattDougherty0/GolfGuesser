"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, ZoomControl } from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { States, marker } from "../game/States";

const pinIcon = marker("#008fcf");

interface MapGuessLeafletProps {
  offline?: boolean;
  pin: { lat: number; lng: number } | null;
  onPinChange: (lat: number, lng: number) => void;
}

function MapClickHandler({ onPinChange }: { onPinChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPinChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapGuessLeaflet({ pin, onPinChange, offline }: MapGuessLeafletProps) {
  const [tileError, setTileError] = useState(false);
  const center: [number, number] = [39.5, -98.5];

  return (
    <MapContainer
      center={center}
      zoom={offline ? 3 : 4}
      minZoom={3}
      maxZoom={10}
      zoomControl={false}
      dragging={true}
      scrollWheelZoom={true}
      doubleClickZoom={false}
      touchZoom={true}
      attributionControl
      style={offline || tileError ? { background: "#101f30" } : undefined}
      className="h-full w-full rounded-xl"
    >
      {offline || tileError ? <States /> : <TileLayer
        eventHandlers={{ tileerror: () => setTileError(true) }}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
      />}
      <ZoomControl position="bottomright" />
      <MapClickHandler onPinChange={onPinChange} />
      {pin && <Marker position={[pin.lat, pin.lng]} icon={pinIcon} />}
    </MapContainer>
  );
}
