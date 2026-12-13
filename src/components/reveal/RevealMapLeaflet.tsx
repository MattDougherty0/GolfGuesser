"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { States, marker } from "../game/States";

const correctIcon = marker("#18bb73");
const guessIcon = marker("#f44259");

interface RevealMapLeafletProps {
  offline?: boolean;
  courseLat: number;
  courseLng: number;
  guessLat: number;
  guessLng: number;
  distanceMiles: number;
  courseName: string;
}

function FitBounds({ offline, tileError, courseLat, courseLng, guessLat, guessLng }: {
  offline?: boolean;
  tileError: boolean;
  courseLat: number;
  courseLng: number;
  guessLat: number;
  guessLng: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (offline) map.attributionControl.setPrefix(false);
    const bounds = L.latLngBounds(
      [courseLat, courseLng],
      [guessLat, guessLng]
    );
    const fit = () => {
      map.invalidateSize({ animate: false });
      map.fitBounds(bounds, { padding: [42, 56], maxZoom: offline || tileError ? 5.5 : 8, animate: false });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, courseLat, courseLng, guessLat, guessLng, offline, tileError]);

  return null;
}

export default function RevealMapLeaflet({
  offline,
  courseLat,
  courseLng,
  guessLat,
  guessLng,
  distanceMiles,
  courseName,
}: RevealMapLeafletProps) {
  const linePositions: [number, number][] = useMemo(
    () => [
      [courseLat, courseLng],
      [guessLat, guessLng],
    ],
    [courseLat, courseLng, guessLat, guessLng]
  );

  const [tileError, setTileError] = useState(false);

  return (
    <MapContainer
      center={[39.5, -98.5]}
      zoom={4}
      scrollWheelZoom={false}
      zoomSnap={0.25}
      zoomControl={true}
      attributionControl
      style={offline || tileError ? { background: "#101f30" } : undefined}
      className="h-full w-full rounded-xl"
    >
      {offline || tileError ? <States /> : <TileLayer
        eventHandlers={{ tileerror: () => setTileError(true) }}
        attribution="Imagery © Esri and contributors"
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      />}

      <FitBounds
        offline={offline}
        tileError={tileError}
        courseLat={courseLat}
        courseLng={courseLng}
        guessLat={guessLat}
        guessLng={guessLng}
      />

      {/* Correct course location */}
      <Marker position={[courseLat, courseLng]} icon={correctIcon}>
        <Tooltip permanent direction={courseLat >= guessLat ? "top" : "bottom"} offset={[0, courseLat >= guessLat ? -35 : 6]} className="reveal-tooltip">
          <span title={courseName}>Course</span>
        </Tooltip>
      </Marker>

      {/* Player's guess */}
      <Marker position={[guessLat, guessLng]} icon={guessIcon}>
        <Tooltip permanent direction={courseLat >= guessLat ? "bottom" : "top"} offset={[0, courseLat >= guessLat ? 6 : -35]} className="reveal-tooltip">
          Your guess
        </Tooltip>
      </Marker>

      {/* Line between the two */}
      <Polyline
        positions={linePositions}
        pathOptions={{ color: offline ? "#63d7ff" : "#C9A84C", weight: 2, dashArray: "6 4", opacity: 0.8 }}
      />

      <div className="leaflet-bottom leaflet-left" style={{ zIndex: 450 }}>
        <span className="leaflet-control rounded bg-black/80 px-2 py-1 text-xs text-white">
          {Math.round(distanceMiles)} mi
        </span>
      </div>
    </MapContainer>
  );
}
