import { useEffect } from "react";
import { GeoJSON, ImageOverlay, useMap } from "react-leaflet";
import L from "leaflet";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import atlas from "us-atlas/states-10m.json";
import cities from "@/data/map-cities.json";
import "./atlas.css";

const topology = atlas as unknown as Topology<{states: GeometryCollection}>;
const states = feature(topology, topology.objects.states);

// Natural Earth populated places, largest first. Keep labels in screen space
// so zooming uncovers smaller cities without letting text overlap.
function CityLabels() {
  const map = useMap();
  useEffect(() => {
    const layer = L.layerGroup().addTo(map);
    const measure = document.createElement("canvas").getContext("2d")!;
    measure.font = '600 11px "Inter Variable", sans-serif';
    function draw() {
      layer.clearLayers();
      const size = map.getSize();
      const occupied: L.Bounds[] = [];
      const gap = map.getZoom() < 4.5 ? 16 : 9;
      const limit = map.getZoom() < 4 ? 48 : map.getZoom() < 5 ? 130 : cities.length;
      for (const [name, lat, lon] of cities.slice(0, limit) as [string, number, number][]) {
        const pos = L.latLng(lat, lon);
        const p = map.latLngToContainerPoint(pos);
        if (p.y < 12 || p.y > size.y - 25 || p.x < 9 || p.x > size.x - 9) continue;
        const width = Math.ceil(measure.measureText(name).width) + 10;
        const left = p.x + width > size.x - 8;
        const x = left ? p.x - width : p.x;
        if ((x < 50 && p.y < 98 && map.zoomControl) || x < 4 || (x + width > size.x - 48 && p.y > size.y - 110)) continue;
        const box = L.bounds([x - gap, p.y - gap], [x + width + gap, p.y + gap]);
        if (occupied.some(other => other.intersects(box))) continue;
        occupied.push(box);
        const label = document.createElement("span");
        label.textContent = name;
        const icon = L.divIcon({ className: "atlas-city" + (left ? " atlas-left" : ""),
          html: label, iconSize: [width, 16], iconAnchor: [left ? width : 0, 8] });
        L.marker(pos, {icon, interactive: false, keyboard: false, zIndexOffset: -2000}).addTo(layer);
      }
    }
    draw();
    map.on("moveend resize", draw);
    return () => {
      map.off("moveend resize", draw);
      layer.remove();
    };
  }, [map]);
  return null;
}

export function States() {
  return <>
    <ImageOverlay url="/terrain.webp" bounds={[[12,-150],[62,-50]]} interactive={false} />
    <GeoJSON data={states} interactive={false}
      style={{ color: "#a6c7cb", opacity: 0.56, weight: 0.9, fillColor: "#48837d", fillOpacity: 0.18 }}
      attribution="U.S. Census Bureau · Natural Earth" />
    <CityLabels />
  </>;
}

export function marker(color: string) {
  return L.divIcon({
    className: "course-marker",
    html: `<svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true">
      <path d="M13 32C10 26 1 20 1 13a12 12 0 1 1 24 0c0 7-9 13-12 19Z" fill="${color}" stroke="white" stroke-width="1.6"/>
      <circle cx="13" cy="13" r="4.5" fill="#0b2133"/></svg>`,
    iconSize: [26,34], iconAnchor: [13,32],
  });
}
