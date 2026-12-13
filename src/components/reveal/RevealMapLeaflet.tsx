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

function FitBounds({ courseLat, courseLng, guessLat, guessLng }: {
  courseLat: number;
  courseLng: number;
  guessLat: number;
  guessLng: number;
}) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds(
      [courseLat, courseLng],
      [guessLat, guessLng]
    );
    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 8, animate: false });
  }, [map, courseLat, courseLng, guessLat, guessLng]);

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
  const midpoint: [number, number] = [
    (courseLat + guessLat) / 2,
    (courseLng + guessLng) / 2,
  ];

  return (
    <MapContainer
      center={[39.5, -98.5]}
      zoom={4}
      scrollWheelZoom={true}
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
        courseLat={courseLat}
        courseLng={courseLng}
        guessLat={guessLat}
        guessLng={guessLng}
      />

      {/* Correct course location */}
      <Marker position={[courseLat, courseLng]} icon={correctIcon}>
        <Tooltip permanent direction="top" offset={[0, -10]} className="reveal-tooltip">
          {courseName}
        </Tooltip>
      </Marker>

      {/* Player's guess */}
      <Marker position={[guessLat, guessLng]} icon={guessIcon}>
        <Tooltip permanent direction="top" offset={[0, -10]} className="reveal-tooltip">
          Your guess
        </Tooltip>
      </Marker>

      {/* Line between the two */}
      <Polyline
        positions={linePositions}
        pathOptions={{ color: offline ? "#63d7ff" : "#C9A84C", weight: 2, dashArray: "6 4", opacity: 0.8 }}
      />

      {/* Distance label at midpoint */}
      {!offline && <Marker
        position={midpoint}
        icon={L.divIcon({
          className: "distance-label",
          html: `<span style="
            background: rgba(13,31,23,0.85);
            color: #C9A84C;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
            border: 1px solid rgba(201,168,76,0.3);
          ">${Math.round(distanceMiles)} miles</span>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        })}
      />}
    </MapContainer>
  );
}
