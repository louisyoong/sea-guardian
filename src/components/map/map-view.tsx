// components/map/map-view.tsx
"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  speciesSightings,
  protectedZones,
  observationRoutes,
} from "@/lib/map-data";
import { speciesInfo } from "@/lib/species";
import type { OverlayState, Species } from "@/lib/types";
import { Card, CardContent } from "../ui/card";

const TOKYO_BAY_CENTER = { lat: 35.5, lng: 139.9 };

// Load the real 3D map client-side only
const Map3D = dynamic(() => import("./Map3D"), { ssr: false });

/** Species marker UI */
const SpeciesMarker = ({ species }: { species: Species }) => {
  const { icon: Icon, color } = speciesInfo[species];
  return (
    <div
      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-background shadow-md"
      style={{ backgroundColor: color, borderColor: "white" }}
    >
      <Icon className="h-5 w-5 text-white" />
    </div>
  );
};

/** Track the current 2D map center and report it up */
function CenterTracker({
  onChange,
}: {
  onChange: (center: { lat: number; lng: number }) => void;
}) {
  const map = useMap();

  React.useEffect(() => {
    if (!map) return;

    // push current center immediately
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

/** Polygons & polylines for 2D mode only */
const MapFeatures = ({ overlays }: { overlays: OverlayState }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary("maps");

  const visibleSpecies = speciesSightings.features.filter(
    (f) => overlays[f.properties.species as Species]
  );

  React.useEffect(() => {
    if (!map || !mapsLib) return;

    const activePolygons: google.maps.Polygon[] = [];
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
        activePolygons.push(polygon);
      });
    }

    const activePolylines: google.maps.Polyline[] = [];
    if (overlays.observationRoutes) {
      observationRoutes.features.forEach(
        (feature: { geometry: { coordinates: number[][] } }) => {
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
          activePolylines.push(polyline);
        }
      );
    }

    return () => {
      activePolygons.forEach((p) => p.setMap(null));
      activePolylines.forEach((p) => p.setMap(null));
    };
  }, [map, mapsLib, overlays.protectedZones, overlays.observationRoutes]);

  return (
    <>
      {visibleSpecies.map((feature, idx) => (
        <AdvancedMarker
          key={idx}
          position={{
            lat: feature.geometry.coordinates[1],
            lng: feature.geometry.coordinates[0],
          }}
        >
          <SpeciesMarker species={feature.properties.species as Species} />
        </AdvancedMarker>
      ))}
    </>
  );
};

type MapViewProps = {
  overlays: OverlayState;
  is3D: boolean; // when true, render the REAL 3D map (maps3d)
};

export default function MapView({ overlays, is3D }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_MAP_ID;

  // state that mirrors the live 2D center; used when switching to 3D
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

  // --- TRUE 3D MODE (Photorealistic 3D) ---
  if (is3D) {
    // Map3D uses the SAME center as 2D (with a default altitude applied inside Map3D)
    return (
      <div className="h-full w-full">
        <Map3D
          center={{ lat: liveCenter.lat, lng: liveCenter.lng }}
          tilt={70}
          heading={25}
          range={1200}
          mode="HYBRID"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    );
  }

  // --- 2D MODE (Vector) — shows your polygons/lines/markers ---
  if (!mapId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Card className="max-w-md text-center">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-destructive">
              Map ID Missing (2D mode)
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              To use 2D Vector maps with overlays, set{" "}
              <code>NEXT_PUBLIC_MAP_ID</code>. Ensure it’s a Vector style with
              3D buildings enabled.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        defaultCenter={TOKYO_BAY_CENTER}
        defaultZoom={11}
        mapId={mapId}
        tilt={0}
        heading={0}
        gestureHandling="greedy"
        disableDefaultUI
        className="h-full w-full"
      >
        {/* keep live center synced from the 2D map */}
        <CenterTracker onChange={setLiveCenter} />
        <MapFeatures overlays={overlays} />
      </Map>
    </APIProvider>
  );
}
