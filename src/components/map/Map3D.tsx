// components/map/Map3D.tsx
"use client";

import { useEffect, useMemo, useRef } from "react";
import type { OverlayState, Species } from "@/lib/types";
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
  className,
  style,
}: Map3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<{
    map3d: any;
    maps3d: any;
    markerLib: any;
    support: {
      hasMarkerCtor: boolean;
      hasPolylineCtor: boolean;
      hasPolygonCtor: boolean;
      hasAltitudeEnum: boolean;
      hasPinElement: boolean;
    };
  } | null>(null);

  const effectiveCenter = useMemo(
    () => ({
      lat: center?.lat ?? 35.5,
      lng: center?.lng ?? 139.9,
      altitude: center?.altitude ?? 400,
    }),
    [center?.lat, center?.lng, center?.altitude]
  );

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
      await ensureScript();

      const maps3d: any = await (window as any).google.maps.importLibrary(
        "maps3d"
      );
      const markerLib: any = await (window as any).google.maps.importLibrary(
        "marker"
      );
      if (!mounted) return;

      const { Map3DElement, MapMode } = maps3d;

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

      const support = {
        hasMarkerCtor: !!maps3d?.Marker3DElement,
        hasPolylineCtor: !!maps3d?.Polyline3DElement,
        hasPolygonCtor: !!maps3d?.Polygon3DElement,
        hasAltitudeEnum: !!maps3d?.AltitudeMode,
        hasPinElement: !!markerLib?.PinElement,
      };
      console.log("[maps3d] support:", support);

      ctxRef.current = { map3d, maps3d, markerLib, support };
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

  // --- NEW: animal SVG badge (colored circle + white silhouette) ---
  function makeSpeciesGraphic(speciesKey: Species, size = 40) {
    const info = speciesInfo[speciesKey];
    const bg = info?.color ?? "#6b7280";

    // SVG paths (64x64 viewBox) — simplified silhouettes
    const animalPathByKey: Record<string, string> = {
      whales:
        "M6 37c0-5 6-9 15-9 1 0 2 0 3 0 2-4 7-7 13-8 4-1 9-1 12 1 2 1 4 2 5 4 1 2 2 4 2 6 0 7-6 12-15 14-7 2-16 3-24 2-7-1-11-4-11-10Zm39-14c-2 0-4 1-4 3s2 3 4 3 4-1 4-3-2-3-4-3Zm-31 6c-4 1-6 3-6 6 0 3 2 5 6 6 4 1 11 1 17 0 7-2 12-5 13-9 0-2 0-4-2-6-3-2-10-1-15 1-2 1-4 2-5 4h-4c-1 0-3 0-4 0Z",
      turtles:
        "M32 16c-9 0-16 7-16 16s7 16 16 16 16-7 16-16-7-16-16-16Zm0 6c6 0 10 5 10 10s-4 10-10 10-10-5-10-10 4-10 10-10Z M32 10c2 0 4 2 4 4v3h-8v-3c0-2 2-4 4-4Z M32 54c-2 0-4-2-4-4v-3h8v3c0 2-2 4-4 4Z M9 30c2-3 6-4 9-2l2 1-1 3c-1 3-3 5-6 6l-3 1-2-3c-1-2 0-4 1-6Z M55 30c-2-3-6-4-9-2l-2 1 1 3c1 3 3 5 6 6l3 1 2-3c1-2 0-4-1-6Z",
      dolphins:
        "M10 37c2-8 12-15 23-16 4-6 11-9 18-8l3 1-3 3c-2 2-4 4-5 6 5 2 9 6 9 11 0 1-1 2-2 2-3 0-6-1-9-3-4 7-12 12-22 12-6 0-10-3-12-8Z M30 20c-1 2-1 4 1 5 2 0 4-2 5-4-2-1-4-1-6-1Z M18 43c2 2 4 3 7 3-3 3-7 4-11 3-1-1-1-2 0-3l4-3Z",
    };

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 64 64");

    // background badge
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "32");
    circle.setAttribute("cy", "32");
    circle.setAttribute("r", "28");
    circle.setAttribute("fill", bg);
    circle.setAttribute("stroke", "white");
    circle.setAttribute("stroke-width", "4");
    svg.appendChild(circle);

    // animal silhouette (white)
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", animalPathByKey[speciesKey] ?? "");
    path.setAttribute("fill", "white");
    svg.appendChild(path);

    const tpl = document.createElement("template");
    tpl.content.append(svg);
    return tpl;
  }

  function makeMarker(
    pos: { lat: number; lng: number; altitude?: number },
    contentNode?: Node
  ) {
    const maps3d = ctxRef.current?.maps3d;
    if (!maps3d) return null;

    const { Marker3DElement, AltitudeMode } = maps3d;

    if (Marker3DElement) {
      try {
        const props: any = { position: pos };
        if (AltitudeMode) props.altitudeMode = AltitudeMode.RELATIVE_TO_GROUND;
        const marker = new Marker3DElement(props);
        if (contentNode) marker.append(contentNode);
        return marker;
      } catch (e) {
        console.warn("Marker3DElement ctor failed, trying custom element:", e);
      }
    }

    // Fallback custom element
    try {
      const el: any = document.createElement("gmp-marker-3d");
      el.position = pos;
      if (contentNode) el.append(contentNode);
      return el;
    } catch (e) {
      console.error("Failed to create 3D marker element", e);
      return null;
    }
  }

  function makePolyline(
    path: Array<{ lat: number; lng: number; altitude?: number }>,
    style: any = {}
  ) {
    const maps3d = ctxRef.current?.maps3d;
    if (!maps3d) return null;
    const { Polyline3DElement } = maps3d;

    if (Polyline3DElement) {
      try {
        // NOTE: some tenants require `coordinates` instead of `path`.
        // We keep fallbacks below where we create routes properly.
        return new Polyline3DElement({ path, ...style });
      } catch (e) {
        console.warn(
          "Polyline3DElement ctor failed, trying custom element:",
          e
        );
      }
    }
    try {
      const el: any = document.createElement("gmp-polyline-3d");
      el.path = path;
      Object.assign(el, style);
      return el;
    } catch (e) {
      console.error("Failed to create polyline 3D element", e);
      return null;
    }
  }

  function makePolygon(
    ringPath: Array<{ lat: number; lng: number; altitude?: number }>,
    style: any = {}
  ) {
    const maps3d = ctxRef.current?.maps3d;
    if (!maps3d) return null;
    const { Polygon3DElement } = maps3d;

    // We no longer rely on `paths/rings/path` since your tenant prefers outerCoordinates;
    // this helper remains for completeness but isn't used for protected zones below.
    if (!Polygon3DElement) return null;
    try {
      const poly = new Polygon3DElement({
        ...style,
      });
      return poly;
    } catch {
      return null;
    }
  }

  // Draw overlays
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx?.map3d || !ctx.maps3d) return;

    const { map3d } = ctx;
    const nodes: any[] = [];

    // 1) Species markers with animal SVGs
    const visibleSpecies = speciesSightings.features.filter(
      (f) => overlays[f.properties.species as Species]
    );
    for (const f of visibleSpecies) {
      const [lng, lat] = f.geometry.coordinates as [number, number];
      const sKey = f.properties.species as Species;

      // ⬇️ Use animal SVG badge instead of PinElement
      const svgBadge = makeSpeciesGraphic(sKey, 44); // size in px
      const marker = makeMarker({ lat, lng, altitude: 50 }, svgBadge as any);
      if (marker) {
        map3d.append(marker);
        nodes.push(marker);
      }
    }

    // 2) Protected zones — 3D API wants outerCoordinates + strokeWidth
    if (overlays.protectedZones) {
      const { Polygon3DElement } = ctx.maps3d || {};
      for (const feature of protectedZones.features) {
        const ring = feature.geometry.coordinates[0] as number[][];
        const outer = ring.map(([lng, lat]) => ({ lat, lng }));

        if (Polygon3DElement) {
          const poly = new Polygon3DElement({
            strokeColor: "#22c55e",
            strokeWidth: 8,
            fillColor: "#22c55e66",
            drawsOccludedSegments: false,
          });
          // Must set AFTER construction:
          poly.outerCoordinates = outer;
          map3d.append(poly);
          nodes.push(poly);
        }
      }
    }

    // 3) Observation routes — 3D API prefers `coordinates`
    if (overlays.observationRoutes) {
      const { Polyline3DElement, AltitudeMode } = ctx.maps3d || {};
      for (const feature of observationRoutes.features as Array<{
        geometry: { coordinates: number[][] };
      }>) {
        const coords = feature.geometry.coordinates.map(([lng, lat]) => ({
          lat,
          lng,
        }));
        if (Polyline3DElement) {
          const line = new Polyline3DElement({
            coordinates: coords,
            strokeColor: "#3b82f6",
            strokeWidth: 6,
            outerColor: "white",
            outerWidth: 0.4,
            ...(AltitudeMode
              ? { altitudeMode: AltitudeMode.RELATIVE_TO_GROUND }
              : {}),
          });
          map3d.append(line);
          nodes.push(line);
        }
      }
    }

    return () => {
      for (const n of nodes) {
        try {
          n.remove();
        } catch {}
      }
    };
  }, [JSON.stringify(overlays)]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
