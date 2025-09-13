import type { Feature, FeatureCollection, Point, Polygon, LineString } from 'geojson';

// --- Species Sightings (Points) ---
const whaleSightings: Feature<Point>[] = [
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [139.8, 35.4] } },
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [140.1, 35.25] } },
];

const turtleSightings: Feature<Point>[] = [
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [139.75, 35.55] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [139.9, 35.6] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [140.05, 35.45] } },
];

const dolphinSightings: Feature<Point>[] = [
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [139.85, 35.5] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [139.95, 35.35] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [139.7, 35.3] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [140.0, 35.2] } },
];

export const speciesSightings: FeatureCollection<Point> = {
  type: 'FeatureCollection',
  features: [...whaleSightings, ...turtleSightings, ...dolphinSightings],
};

// --- Protected Zones (Polygons) ---
export const protectedZones: FeatureCollection<Polygon> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Uraga Channel Breeding Ground', protection_level: 'High' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [139.7, 35.2], [139.8, 35.2], [139.8, 35.3], [139.7, 35.3], [139.7, 35.2]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Banzu Tidal Flat Conservation Area', protection_level: 'Medium' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [139.85, 35.55], [140.0, 35.55], [140.0, 35.65], [139.85, 35.65], [139.85, 35.55]
        ]]
      }
    }
  ]
};

// --- Observation Routes (Lines) ---
export const observationRoutes: FeatureCollection<LineString> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { route_name: 'Southern Loop Patrol' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [139.75, 35.15], [140.0, 35.18], [140.1, 35.3], [139.9, 35.4]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { route_name: 'Northern Bay Survey' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [139.7, 35.6], [139.8, 35.68], [139.95, 35.65], [140.05, 35.5]
        ]
      }
    }
  ]
};

// --- Combined Data for AI Context ---
export const allMapData = {
  speciesSightings,
  protectedZones,
  observationRoutes
};
