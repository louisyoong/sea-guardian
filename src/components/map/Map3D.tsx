// components/map/Map3D.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { OverlayState, Species, UserPolygon } from "@/lib/types";
import { USER_POLYGON_COLORS } from "@/lib/polygon-utils";
import { speciesInfo } from "@/lib/species";
import {
  speciesSightings,
  protectedZones,
  observationRoutes,
} from "@/lib/map-data";

const SCRIPT_ID = "google-maps-js-beta";

type Map3DProps = {
  center?: { lat: number; lng: number; altitude?: number };
  heading?: number;
  tilt?: number;
  range?: number; // camera distance (meters)
  mode?: "HYBRID" | "SATELLITE" | "VECTOR";
  overlays: OverlayState;
  userPolygons: UserPolygon[];
  className?: string;
  style?: React.CSSProperties;
};

export default function Map3D({
  center,
  heading = 25,
  tilt = 70,
  range = 1200,
  mode = "HYBRID",
  overlays,
  userPolygons,
  className,
  style,
}: Map3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  const ctxRef = useRef<{
    map3d: any;
    maps3d: any;
    markerLib: any;
    popover: any | null; // one shared popover
    nodes: HTMLElement[]; // appended overlay elements to cleanup
  } | null>(null);

  const [ready, setReady] = useState(false);

  const effectiveCenter = useMemo(
    () => ({
      lat: center?.lat ?? 26.185,
      lng: center?.lng ?? 127.6,
      altitude: center?.altitude ?? 400,
    }),
    [center?.lat, center?.lng, center?.altitude]
  );

  // Load JS API + create the Map3DElement and one shared Popover
  useEffect(() => {
    if (!hostRef.current) return;
    const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!API_KEY) {
      console.error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY");
      return;
    }

    const ensureScript = () =>
      new Promise<void>((resolve, reject) => {
        if ((window as any).google?.maps?.importLibrary) return resolve();
        let script = document.getElementById(
          SCRIPT_ID
        ) as HTMLScriptElement | null;
        if (!script) {
          script = document.createElement("script");
          script.id = SCRIPT_ID;
          script.async = true;
          script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&v=beta&libraries=maps3d,marker`;
          script.onerror = () =>
            reject(new Error("Failed to load Google Maps JS"));
          document.head.appendChild(script);
        }
        script.onload = () => resolve();
      });

    let mounted = true;

    const init = async () => {
      setReady(false);
      await ensureScript();

      const maps3d: any = await (window as any).google.maps.importLibrary(
        "maps3d"
      );
      const markerLib: any = await (window as any).google.maps.importLibrary(
        "marker"
      );
      if (!mounted) return;

      const { Map3DElement, MapMode, PopoverElement } = maps3d;

      if (ctxRef.current?.map3d) {
        try {
          ctxRef.current.map3d.remove();
        } catch {}
        ctxRef.current = null;
      }

      const map3d = new Map3DElement({
        center: effectiveCenter,
        mode: MapMode[mode],
        tilt,
        range,
        heading,
      });

      hostRef.current!.appendChild(map3d);

      // 👉 fly camera immediately to the desired place (no animation)
      map3d.flyCameraTo({
        end: { center: effectiveCenter, tilt, range, heading },
        durationMillis: 0, // jump instantly
      });

      const popover = new PopoverElement({ open: false });
      map3d.append(popover);

      ctxRef.current = { map3d, maps3d, markerLib, popover, nodes: [] };
      setReady(true);
    };

    init();

    return () => {
      mounted = false;
      if (ctxRef.current?.map3d) {
        try {
          ctxRef.current.map3d.remove();
        } catch {}
        ctxRef.current = null;
      }
      setReady(false);
    };
  }, [
    effectiveCenter.lat,
    effectiveCenter.lng,
    effectiveCenter.altitude,
    heading,
    tilt,
    range,
    mode,
  ]);

  // 👉 (Optional) If center prop changes later, update camera (smooth)
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx?.map3d) return;
    ctx.map3d.flyCameraTo({
      end: { center: effectiveCenter, tilt, range, heading },
      durationMillis: 600, // make it 0 for an instant jump
    });
  }, [
    ready,
    effectiveCenter.lat,
    effectiveCenter.lng,
    effectiveCenter.altitude,
    tilt,
    range,
    heading,
  ]);

  // Helpers
  function clearNodes() {
    const ctx = ctxRef.current;
    if (!ctx) return;
    for (const n of ctx.nodes) {
      try {
        n.remove();
      } catch {}
    }
    ctx.nodes = [];
  }

  function avgBoundsCenter(points: Array<{ lat: number; lng: number }>) {
    const bounds = new (window as any).google.maps.LatLngBounds();
    points.forEach((p) => bounds.extend(p));
    const c = bounds.getCenter();
    return { lat: c.lat(), lng: c.lng(), altitude: 100 };
  }

  function makeSpeciesSvgTemplate(
    speciesKey: Species,
    size = 44
  ): HTMLTemplateElement {
    const info = speciesInfo[speciesKey];
    const bg = info?.color ?? "#6b7280";

    const animalPathByKey: Record<string, string> = {
      whales:
        "M6 37c0-5 6-9 15-9 1 0 2 0 3 0 2-4 7-7 13-8 4-1 9-1 12 1 2 1 4 2 5 4 1 2 2 4 2 6 0 7-6 12-15 14-7 2-16 3-24 2-7-1-11-4-11-10Zm39-14c-2 0-4 1-4 3s2 3 4 3 4-1 4-3-2-3-4-3Zm-31 6c-4 1-6 3-6 6 0 3 2 5 6 6 4 1 11 1 17 0 7-2 12-5 13-9 0-2 0-4-2-6-3-2-10-1-15 1-2 1-4 2-5 4h-4c-1 0-3 0-4 0Z",
      turtles:
        "M32 16c-9 0-16 7-16 16s7 16 16 16 16-7 16-16-7-16-16-16Zm0 6c6 0 10 5 10 10s-4 10-10 10-10-5-10-10 4-10 10-10Z M32 10c2 0 4 2 4 4v3h-8v-3c0-2 2-4 4-4Z M32 54c-2 0-4-2-4-4v-3h8v3c0 2-2 4-4 4Z M9 30c2-3 6-4 9-2l-2 1 1 3c-1 3-3 5-6 6l-3 1-2-3c-1-2 0-4 1-6Z M55 30c-2-3-6-4-9-2l-2 1 1 3c1 3 3 5 6 6l3 1 2-3c1-2 0-4-1-6Z",
      dolphins:
        "M10 37c2-8 12-15 23-16 4-6 11-9 18-8l3 1-3 3c-2 2-4 4-5 6 5 2 9 6 9 11 0 1-1 2-2 2-3 0-6-1-9-3-4 7-12 12-22 12-6 0-10-3-12-8Z M30 20c-1 2-1 4 1 5 2 0 4-2 5-4-2-1-4-1-6-1Z M18 43c2 2 4 3 7 3-3 3-7 4-11 3-1-1-1-2 0-3l4-3Z",
    };

    const svgNS = "http://www.w3.org/2000/svg";
    const tpl = document.createElement("template");

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 64 64");
    (svg.style as any).pointerEvents = "none";

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "32");
    circle.setAttribute("cy", "32");
    circle.setAttribute("r", "28");
    circle.setAttribute("fill", bg);
    circle.setAttribute("stroke", "white");
    circle.setAttribute("stroke-width", "4");
    svg.appendChild(circle);

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", animalPathByKey[speciesKey] ?? "");
    path.setAttribute("fill", "white");
    svg.appendChild(path);

    tpl.content.append(svg);
    return tpl;
  }

  function openSharedPopover(opts: {
    anchor: { lat: number; lng: number; altitude?: number } | HTMLElement;
    title: string;
    lat?: number;
    lng?: number;
    lines?: string[];
  }) {
    const ctx = ctxRef.current;
    if (!ctx?.popover || !ctx.maps3d) return;
    const { popover, maps3d } = ctx;
    const { AltitudeMode } = maps3d;

    popover.innerHTML = "";

    const wrap = document.createElement("div");
    // (Your current styles kept as-is)
    wrap.style.background = "#141414";
    wrap.style.color = "#fff";
    wrap.style.border = "none";
    wrap.style.borderRadius = "2px";
    wrap.style.padding = "1px";
    wrap.style.fontSize = "13px";

    const header = document.createElement("div");
    header.style.fontWeight = "600";
    header.style.marginBottom = "6px";
    header.textContent = opts.title;
    wrap.appendChild(header);

    if (opts.lat !== undefined && opts.lng !== undefined) {
      const latLine = document.createElement("div");
      latLine.textContent = `lat: ${opts.lat.toFixed(5)}`;
      wrap.appendChild(latLine);

      const lonLine = document.createElement("div");
      lonLine.textContent = `lon: ${opts.lng.toFixed(5)}`;
      wrap.appendChild(lonLine);
    }

    if (opts.lines?.length) {
      for (const s of opts.lines) {
        const line = document.createElement("div");
        line.textContent = s;
        wrap.appendChild(line);
      }
    }

    popover.append(wrap);
    (popover as any).positionAnchor = opts.anchor;
    (popover as any).altitudeMode = AltitudeMode.RELATIVE_TO_GROUND;
    popover.open = true;
  }

  useEffect(() => {
    if (!ready) return;

    const ctx = ctxRef.current;
    if (!ctx?.map3d) return;

    const { map3d, maps3d, markerLib } = ctx;
    const {
      Marker3DElement,
      Marker3DInteractiveElement,
      Polyline3DInteractiveElement,
      Polygon3DInteractiveElement,
      AltitudeMode,
    } = maps3d;
    const { PinElement } = markerLib;

    clearNodes();

    const visibleSpecies = speciesSightings.features.filter(
      (f) => overlays[f.properties.species as Species]
    );

    for (const f of visibleSpecies) {
      const [lng, lat] = f.geometry.coordinates as [number, number];
      const sKey = f.properties.species as Species;
      const { name } = speciesInfo[sKey];

      const svgTpl = makeSpeciesSvgTemplate(sKey, 44);
      const svgMarker = new Marker3DElement({
        position: { lat, lng, altitude: 40 },
        altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
      });
      svgMarker.append(svgTpl);
      map3d.append(svgMarker);
      ctx.nodes.push(svgMarker);

      const pin = new PinElement({
        background: "rgba(247, 247, 247, 0)",
        borderColor: "rgba(255, 255, 255, 0)",
        glyph: "",
        scale: 1.2,
      });

      const hotspot = new Marker3DInteractiveElement({
        position: { lat, lng, altitude: 40 },
        altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
      });
      hotspot.style.pointerEvents = "auto";
      hotspot.append(pin);
      hotspot.addEventListener("gmp-click", () => {
        openSharedPopover({
          anchor: hotspot,
          title: name,
          lat,
          lng,
        });
      });

      map3d.append(hotspot);
      ctx.nodes.push(hotspot);
    }

    if (overlays.protectedZones) {
      for (const feature of protectedZones.features) {
        const ring = feature.geometry.coordinates[0] as number[][];
        const coords = ring.map(([lng, lat]) => ({ lat, lng }));
        const center = avgBoundsCenter(coords);

        const poly = new Polygon3DInteractiveElement({
          strokeColor: "#22c55e",
          strokeWidth: 8,
          fillColor: "#22c55e66",
          drawsOccludedSegments: false,
        });
        (poly as any).outerCoordinates = coords;

        poly.addEventListener("gmp-click", () => {
          openSharedPopover({
            anchor: center,
            title: "Protected Zone",
            lat: center.lat,
            lng: center.lng,
          });
        });

        map3d.append(poly);
        ctx.nodes.push(poly);
      }
    }

    if (overlays.observationRoutes) {
      for (const feature of observationRoutes.features as Array<{
        geometry: { coordinates: number[][] };
        properties?: Record<string, any>;
      }>) {
        const coords = feature.geometry.coordinates.map(([lng, lat]) => ({
          lat,
          lng,
        }));
        const center = avgBoundsCenter(coords);

        const line = new Polyline3DInteractiveElement({
          coordinates: coords,
          strokeColor: "#3b82f6",
          strokeWidth: 6,
          outerColor: "white",
          outerWidth: 0.4,
          altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
        });

        line.addEventListener("gmp-click", () => {
          openSharedPopover({
            anchor: center,
            title: "Observation Route",
            lat: center.lat,
            lng: center.lng,
            lines: [
              feature.properties?.name
                ? String(feature.properties.name)
                : `Path length: ${coords.length} pts`,
            ],
          });
        });

        map3d.append(line);
        ctx.nodes.push(line);
      }
    }

    // ✅ User-defined polygons (circular areas)
    for (const [index, userPolygon] of userPolygons.entries()) {
      const coords = userPolygon.coordinates.map(([lng, lat]) => ({
        lat,
        lng,
      }));
      const center = avgBoundsCenter(coords);
      const color =
        userPolygon.color ??
        USER_POLYGON_COLORS[index % USER_POLYGON_COLORS.length];

      const poly = new Polygon3DInteractiveElement({
        strokeColor: color,
        strokeWidth: 10,
        fillColor: color + "88", // Add transparency
        drawsOccludedSegments: false,
      });
      (poly as any).outerCoordinates = coords;

      poly.addEventListener("gmp-click", () => {
        openSharedPopover({
          anchor: center,
          title: userPolygon.name,
          lat: center.lat,
          lng: center.lng,
          lines: [userPolygon.message],
        });
      });

      map3d.append(poly);
      ctx.nodes.push(poly);
    }

    return () => {
      clearNodes();
      if (ctx.popover) ctx.popover.open = false;
    };
  }, [ready, overlays, userPolygons]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
