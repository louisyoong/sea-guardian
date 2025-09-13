'use client';

import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  Polygon,
  Polyline,
} from '@vis.gl/react-google-maps';
import { speciesSightings, protectedZones, observationRoutes } from '@/lib/map-data';
import { speciesInfo } from '@/lib/species';
import type { OverlayState, Species } from '@/lib/types';
import { Card, CardContent } from '../ui/card';
import type { SVGProps } from 'react';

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


export default function MapView({ overlays }: { overlays: OverlayState }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_MAP_ID;

  if (!apiKey || !mapId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
         <Card className="max-w-md text-center">
            <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-destructive">Configuration Error</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Google Maps API Key or Map ID is missing. Please create a <code>.env.local</code> file and set <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> and <code>NEXT_PUBLIC_MAP_ID</code>.
                </p>
                <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener noreferrer" className='text-primary text-sm font-medium mt-4 inline-block'>Get API Key</a>
            </CardContent>
        </Card>
      </div>
    );
  }

  const visibleSpecies = speciesSightings.features.filter(
    (feature) => overlays[feature.properties.species as Species]
  );

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        defaultCenter={TOKYO_BAY_CENTER}
        defaultZoom={9}
        mapId={mapId}
        tilt={60}
        heading={30}
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        className="h-full w-full"
      >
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

        {/* Render Protected Zones */}
        {overlays.protectedZones &&
          protectedZones.features.map((feature, index) => (
            <Polygon
              key={index}
              paths={feature.geometry.coordinates}
              strokeColor="hsl(var(--accent))"
              strokeOpacity={0.8}
              strokeWeight={2}
              fillColor="hsl(var(--accent))"
              fillOpacity={0.35}
            />
          ))}

        {/* Render Observation Routes */}
        {overlays.observationRoutes &&
          observationRoutes.features.map((feature, index) => (
            <Polyline
              key={index}
              path={feature.geometry.coordinates.map(c => ({lat: c[1], lng: c[0]}))}
              strokeColor="hsl(var(--primary))"
              strokeOpacity={0.8}
              strokeWeight={3}
              icons={[{
                icon: {
                    path: 'M -1,0 1,0',
                    strokeOpacity: 1,
                    scale: 3,
                    strokeColor: 'white'
                },
                offset: '0',
                repeat: '20px'
              }]}
            />
          ))}
      </Map>
    </APIProvider>
  );
}
