"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  speciesSightings,
  protectedZones,
  observationRoutes,
} from "@/lib/map-data";
import { speciesInfo } from "@/lib/species";
import type { OverlayState, Species, UserPolygon } from "@/lib/types";
import { USER_POLYGON_COLORS } from "@/lib/polygon-utils";
import { Card, CardContent } from "../ui/card";

const TOKYO_BAY_CENTER = { lat: 26.185, lng: 127.6 };

// Load the real 3D map client-side only
const Map3D = dynamic(() => import("./Map3D"), { ssr: false });

const SpeciesMarker = ({
  species,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  species: Species;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}) => {
  const { icon: Icon, color } = speciesInfo[species];
  return (
    <div
      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-md cursor-pointer"
      style={{ backgroundColor: color }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      <Icon className="h-7 w-7 text-white" />
    </div>
  );
};

function CenterTracker({
  onChange,
}: {
  onChange: (center: { lat: number; lng: number }) => void;
}) {
  const map = useMap();

  React.useEffect(() => {
    if (!map) return;

    const c = map.getCenter();
    if (c) onChange({ lat: c.lat(), lng: c.lng() });

    const handle = map.addListener("center_changed", () => {
      const center = map.getCenter();
      if (center) onChange({ lat: center.lat(), lng: center.lng() });
    });

    return () => {
      handle?.remove();
    };
  }, [map, onChange]);

  return null;
}

function usePixelPosition(lat: number, lng: number) {
  const map = useMap();
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    if (!map || lat == null || lng == null) return;

    const proj = map.getProjection?.();
    const bounds = map.getBounds();
    if (!proj || !bounds) return;

    const topRight = proj.fromLatLngToPoint(bounds.getNorthEast());
    const bottomLeft = proj.fromLatLngToPoint(bounds.getSouthWest());
    const scale = Math.pow(2, map.getZoom() ?? 0);
    const worldPoint = proj.fromLatLngToPoint(new google.maps.LatLng(lat, lng));
    if (!topRight || !bottomLeft || !worldPoint) return;

    const x = (worldPoint.x - bottomLeft.x) * scale;
    const y = (worldPoint.y - topRight.y) * scale;

    setPos({ x, y });
  }, [map, lat, lng]);

  return pos;
}

const FloatingTooltip = ({
  lat,
  lng,
  children,
}: {
  lat: number;
  lng: number;
  children: React.ReactNode;
}) => {
  const pos = usePixelPosition(lat, lng);

  if (!pos) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        transform: "translate(-50%, -160%)",
        zIndex: 1000,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
};

// A dedicated component for a species marker with tooltip
const SpeciesMarkerWithTooltip = ({
  feature,
  setHovered,
}: {
  feature: any;
  setHovered: React.Dispatch<
    React.SetStateAction<{
      title: string;
      subtitle?: string;
      lat: number;
      lng: number;
    } | null>
  >;
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const lat = feature.geometry.coordinates[1];
  const lng = feature.geometry.coordinates[0];
  const sp = feature.properties.species as Species;
  const { name } = speciesInfo[sp];

  const subtitle =
    feature.properties?.notes ??
    (feature.properties?.count
      ? `Count: ${feature.properties.count}`
      : undefined);

  // attach hover listeners
  React.useEffect(() => {
    if (!marker) return;
    const el = marker.content as HTMLElement | null;
    if (!el) return;

    const onEnter = () => setHovered({ title: name, subtitle, lat, lng });
    const onLeave = () => setHovered(null);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [marker, name, subtitle, lat, lng, setHovered]);

  return (
    <AdvancedMarker position={{ lat, lng }} ref={markerRef}>
      <SpeciesMarker species={sp} />
    </AdvancedMarker>
  );
};

const MapFeatures = ({ overlays, userPolygons }: { overlays: OverlayState; userPolygons: UserPolygon[] }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary("maps");

  const visibleSpecies = speciesSightings.features.filter(
    (f) => !!f.properties && overlays[f.properties.species as Species]
  );

  const [hovered, setHovered] = React.useState<{
    title: string;
    subtitle?: string;
    lat: number;
    lng: number;
  } | null>(null);

  const fmt = (n: number) => n.toFixed(5);

  // ✅ Zones & Routes hover
  React.useEffect(() => {
    if (!map || !mapsLib) return;

    const polys: google.maps.Polygon[] = [];
    const lines: google.maps.Polyline[] = [];

    if (overlays.protectedZones) {
      protectedZones.features.forEach((feature) => {
        const ring = feature.geometry.coordinates[0] as number[][];
        const paths = ring.map(([lng, lat]) => ({ lat, lng }));

        const polygon = new mapsLib.Polygon({
          paths,
          strokeColor: "hsl(var(--accent))",
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: "hsl(var(--accent))",
          fillOpacity: 0.35,
          map,
        });

        const bounds = new google.maps.LatLngBounds();
        paths.forEach((p) => bounds.extend(p));
        const center = bounds.getCenter();

        polygon.addListener("mouseover", () => {
          setHovered({
            title: "Protected Zone",
            subtitle: feature.properties?.name ?? "Unnamed Zone",
            lat: center.lat(),
            lng: center.lng(),
          });
        });
        polygon.addListener("mouseout", () => setHovered(null));

        polys.push(polygon);
      });
    }

    if (overlays.observationRoutes) {
      observationRoutes.features.forEach((feature) => {
        const path = feature.geometry.coordinates.map(([lng, lat]) => ({
          lat,
          lng,
        }));

        const polyline = new mapsLib.Polyline({
          path,
          strokeColor: "hsl(var(--primary))",
          strokeOpacity: 0.8,
          strokeWeight: 3,
          icons: [
            {
              icon: {
                path: "M -1,0 1,0",
                strokeOpacity: 1,
                scale: 3,
                strokeColor: "white",
              },
              offset: "0",
              repeat: "20px",
            },
          ],
          map,
        });

        const bounds = new google.maps.LatLngBounds();
        path.forEach((p) => bounds.extend(p));
        const center = bounds.getCenter();

        polyline.addListener("mouseover", () => {
          setHovered({
            title: "Observation Route",
            subtitle: `Route with ${path.length} points`,
            lat: center.lat(),
            lng: center.lng(),
          });
        });
        polyline.addListener("mouseout", () => setHovered(null));

        lines.push(polyline);
      });
    }

    // ✅ User-defined polygons (circular areas)
    userPolygons.forEach((userPolygon, index) => {
      const paths = userPolygon.coordinates.map(([lng, lat]) => ({ lat, lng }));

      const color =
        userPolygon.color ??
        USER_POLYGON_COLORS[index % USER_POLYGON_COLORS.length];

      const polygon = new mapsLib.Polygon({
        paths,
        strokeColor: color,
        strokeOpacity: 0.9,
        strokeWeight: 3,
        fillColor: color,
        fillOpacity: 0.25,
        map,
      });

      const bounds = new google.maps.LatLngBounds();
      paths.forEach((p) => bounds.extend(p));
      const center = bounds.getCenter();

      polygon.addListener("mouseover", () => {
        setHovered({
          title: userPolygon.name,
          subtitle: userPolygon.message,
          lat: center.lat(),
          lng: center.lng(),
        });
      });
      polygon.addListener("mouseout", () => setHovered(null));

      polys.push(polygon);
    });

    return () => {
      polys.forEach((p) => p.setMap(null));
      lines.forEach((l) => l.setMap(null));
    };
  }, [map, mapsLib, overlays, userPolygons]);

  return (
    <>
      {/* Species Markers */}
      {visibleSpecies.map((feature, idx) => (
        <SpeciesMarkerWithTooltip
          key={idx}
          feature={feature}
          setHovered={setHovered}
        />
      ))}

      {/* Shared Floating Tooltip */}
      {hovered && (
        <FloatingTooltip lat={hovered.lat} lng={hovered.lng}>
          <div className="bg-[#141414] text-white rounded shadow-md p-4 text-xs min-w-[200px]">
            <div className="font-semibold text-sm">{hovered.title}</div>
            {hovered.subtitle && (
              <div className="text-muted-foreground mt-1">
                {hovered.subtitle}
              </div>
            )}
            <div className="mt-1 font-mono">
              lat: {fmt(hovered.lat)}
              <br />
              lng: {fmt(hovered.lng)}
            </div>
          </div>
        </FloatingTooltip>
      )}
    </>
  );
};

type MapViewProps = {
  overlays: OverlayState;
  is3D: boolean;
  userPolygons: UserPolygon[];
  theme?: "light" | "dark";
};

export default function MapView({
  overlays,
  is3D,
  userPolygons,
  theme = "light",
}: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_MAP_ID;

  const [liveCenter, setLiveCenter] = React.useState<{
    lat: number;
    lng: number;
  }>(TOKYO_BAY_CENTER);

  if (!apiKey) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Card className="max-w-md text-center">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-destructive">
              Configuration Error
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Missing <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in{" "}
              <code>.env.local</code>.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (is3D) {
    return (
      <div className="h-full w-full">
        <Map3D
          center={{ lat: liveCenter.lat, lng: liveCenter.lng }}
          tilt={70}
          heading={25}
          range={1200}
          mode="HYBRID"
          overlays={overlays}
          userPolygons={userPolygons}
        />
      </div>
    );
  }

  if (!mapId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Card className="max-w-md text-center">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-destructive">
              Map ID Missing (2D mode)
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Set <code>NEXT_PUBLIC_MAP_ID</code> in your{" "}
              <code>.env.local</code>. Ensure it's a vector style with 3D
              buildings enabled.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="relative h-full w-full">
        <Map
          // colorScheme only applies when the map is created, so remount on change
          key={theme}
          colorScheme={theme === "dark" ? "DARK" : "LIGHT"}
          defaultCenter={liveCenter}
          defaultZoom={11}
          mapId={mapId}
          tilt={0}
          heading={0}
          gestureHandling="greedy"
          disableDefaultUI
          className="h-full w-full"
        >
          <CenterTracker onChange={setLiveCenter} />
          <MapFeatures overlays={overlays} userPolygons={userPolygons} />
        </Map>
      </div>
    </APIProvider>
  );
}
