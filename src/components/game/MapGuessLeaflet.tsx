"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, ZoomControl } from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { States, marker } from "../game/States";

const pinIcon = marker("#36ceff");

interface MapGuessLeafletProps {
  offline?: boolean;
  expanded?: boolean;
  pin: { lat: number; lng: number } | null;
  onPinChange: (lat: number, lng: number) => void;
}

function MapClickHandler({ onPinChange, expanded, pin, offline }: MapGuessLeafletProps) {
  const map = useMapEvents({
    click(e) {
      const point = e.latlng.wrap();
      onPinChange(point.lat, point.lng);
    },
    keydown(e) {
      if (e.originalEvent.key !== "Enter" || e.originalEvent.target !== map.getContainer()) return;
      const center = map.getCenter().wrap();
      onPinChange(center.lat, center.lng);
    },
  });
  useEffect(() => {
    if (expanded) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [expanded, map]);
  useEffect(() => {
    if (offline) map.attributionControl.setPrefix(false);
    const container = map.getContainer();
    container.setAttribute("aria-label", "Course map. Pan with arrow keys and press Enter to place the pin at the center.");
    let moved = false;
    const markMoved = () => { moved = true; };
    map.on("dragstart click keydown", markMoved);
    const fit = () => {
      map.invalidateSize({ animate: false });
      if (pin) {
        map.panTo([pin.lat, pin.lng], { animate: false });
      } else if (!moved) {
        map.fitBounds([[24, -125], [50, -66]], { padding: [12, 12], animate: false });
      }
    };
    let initial = true;
    const observer = new ResizeObserver(() => {
      if (!initial || !pin) fit();
      initial = false;
    });
    observer.observe(container);
    return () => {
      map.off("dragstart click keydown", markMoved);
      observer.disconnect();
    };
  }, [map, pin, offline]);
  return null;
}

export default function MapGuessLeaflet({ pin, onPinChange, offline, expanded }: MapGuessLeafletProps) {
  const [tileError, setTileError] = useState(false);
  const center: [number, number] = [39.5, -98.5];

  return (
    <MapContainer
      center={center}
      zoom={offline ? 3 : 4}
      minZoom={2}
      zoomSnap={0.25}
      maxBounds={[[5, -165], [70, -30]]}
      maxBoundsViscosity={1}
      maxZoom={10}
      zoomControl={false}
      dragging={true}
      scrollWheelZoom={false}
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
      <MapClickHandler offline={offline} expanded={expanded} pin={pin} onPinChange={onPinChange} />
      {pin && <Marker position={[pin.lat, pin.lng]} icon={pinIcon} interactive={false} keyboard={false} />}
    </MapContainer>
  );
}
