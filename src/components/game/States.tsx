import { GeoJSON } from "react-leaflet";
import L from "leaflet";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import atlas from "us-atlas/states-10m.json";

const topology = atlas as unknown as Topology<{states: GeometryCollection}>;
const states = feature(topology, topology.objects.states);

export function States() {
  return <GeoJSON data={states} interactive={false}
    style={{ color: "#76a1ba", weight: 1, fillColor: "#284c63", fillOpacity: 1 }}
    attribution="U.S. Census Bureau" />;
}

export function marker(color: string) {
  return L.divIcon({
    className: "course-marker",
    html: `<div style="width:18px;height:18px;border:3px solid white;border-radius:50%;background:${color};box-shadow:0 2px 8px #0009"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}
