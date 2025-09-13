'use client';

import React from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { speciesSightings, protectedZones, observationRoutes } from '@/lib/map-data';
import { speciesInfo } from '@/lib/species';
import type { OverlayState, Species } from '@/lib/types';
import { Card, CardContent } from '../ui/card';

const TOKYO_BAY_CENTER = { lat: 35.5, lng: 139.9 };

// Custom marker component with SVG icon
const SpeciesMarker = ({ species }: { species: Species }) => {
  const { icon: Icon, color } = speciesInfo[species];
  return (
    <div
      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-background shadow-md"
      style={{
        backgroundColor: color,
        borderColor: 'white',
      }}
    >
      <Icon className="h-5 w-5 text-white" />
    </div>
  );
};

const MapFeatures = ({ overlays }: { overlays: OverlayState }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  
  const visibleSpecies = speciesSightings.features.filter(
    (feature) => overlays[feature.properties.species as Species]
  );
  
  React.useEffect(() => {
    if (!map || !mapsLib) return;

    const activePolygons: google.maps.Polygon[] = [];
    if (overlays.protectedZones) {
      protectedZones.features.forEach((feature) => {
        const polygon = new mapsLib.Polygon({
          paths: feature.geometry.coordinates[0].map((coords: number[]) => ({ lat: coords[1], lng: coords[0] })),
          strokeColor: "hsl(var(--accent))",
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: "hsl(var(--accent))",
          fillOpacity: 0.35,
          map: map,
        });
        activePolygons.push(polygon);
      });
    }
    
    const activePolylines: google.maps.Polyline[] = [];
    if (overlays.observationRoutes) {
      observationRoutes.features.forEach((feature: { geometry: { coordinates: any[]; }; }) => {
        const polyline = new mapsLib.Polyline({
            path: feature.geometry.coordinates.map(c => ({lat: c[1], lng: c[0]})),
            strokeColor: "hsl(var(--primary))",
            strokeOpacity: 0.8,
            strokeWeight: 3,
            icons: [{
              icon: {
                  path: 'M -1,0 1,0',
                  strokeOpacity: 1,
                  scale: 3,
                  strokeColor: 'white'
              },
              offset: '0',
              repeat: '20px'
            }],
            map: map,
        });
        activePolylines.push(polyline);
      });
    }

    return () => {
      activePolygons.forEach(p => p.setMap(null));
      activePolylines.forEach(p => p.setMap(null));
    };

  }, [map, mapsLib, overlays.protectedZones, overlays.observationRoutes]);


  return (
    <>
      {/* Render Species Markers */}
      {visibleSpecies.map((feature, index) => (
        <AdvancedMarker
          key={index}
          position={{
            lat: feature.geometry.coordinates[1],
            lng: feature.geometry.coordinates[0],
          }}
        >
          <SpeciesMarker species={feature.properties.species as Species} />
        </AdvancedMarker>
      ))}
    </>
  )
}

type MapViewProps = {
  overlays: OverlayState;
  is3D: boolean;
};


export default function MapView({ overlays, is3D }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_MAP_ID;

  if (!apiKey || !mapId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
         <Card className="max-w-md text-center">
            <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-destructive">Configuration Error</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Google Maps API Key or Map ID is missing. Please create a <code>.env.local</code> file and set <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> and <code>NEXT_PUBLIC_MAP_ID</code>. Make sure your Map ID has "Vector" maps for JavaScript enabled.
                </p>
                <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener noreferrer" className='text-primary text-sm font-medium mt-4 inline-block'>Get API Key & Map ID</a>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        key={is3D ? '3d' : '2d'}
        defaultCenter={TOKYO_BAY_CENTER}
        defaultZoom={is3D ? 16 : 12}
        mapId={mapId}
        tilt={is3D ? 75 : 0}
        heading={is3D ? 30 : 0}
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        className="h-full w-full"
      >
        <MapFeatures overlays={overlays} />
      </Map>
    </APIProvider>
  );
}
