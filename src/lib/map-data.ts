// lib/map-data.ts
import type { Feature, FeatureCollection, Point, Polygon, LineString } from 'geojson';

// Okinawa area bounds used below (roughly):
// lng: 127.3 – 128.1  |  lat: 26.0 – 26.9

// --- Species Sightings (Points) ---

// Whales (kept small, just relocated to Okinawa waters)
const whaleSightings: Feature<Point>[] = [
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [128.45, 26.05] } },
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [127.52, 26.10] } },
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [127.40, 26.15] } },
  { type: 'Feature', properties: { species: 'whales' }, geometry: { type: 'Point', coordinates: [127.35, 26.08] } },
];

// Turtles (~10 sightings, coastal/reef-adjacent around central–south Okinawa)
// Turtles (~10 sightings) — clustered around Aka Island (Kerama), near shore/reef
const turtleSightings: Feature<Point>[] = [
  // West & northwest fringing reefs of Aka
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.300, 26.215] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.292, 26.222] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.308, 26.228] } },

  // North & northeast shallows toward Aka-Ojima channel
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.83, 26.513] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.333, 26.232] } },

  // East reef slope facing Zamami strait
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.342, 26.220] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.336, 26.210] } },

  // South & southwest lagoon mouths
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.315, 26.198] } },
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.300, 26.205] } },

  // Offshore patch reef just west of Aka
  { type: 'Feature', properties: { species: 'turtles' }, geometry: { type: 'Point', coordinates: [127.282, 26.210] } },
];


// Dolphins (~10 sightings, a bit further offshore NE/E of the island)
const dolphinSightings: Feature<Point>[] = [
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.45, 26.15] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.45, 27.05] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.35, 26.05] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.95, 26.35] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.88, 26.52] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.76, 26.46] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [128.00, 26.42] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.92, 26.38] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.83, 26.50] } },
  { type: 'Feature', properties: { species: 'dolphins' }, geometry: { type: 'Point', coordinates: [127.97, 26.47] } },
];

export const speciesSightings: FeatureCollection<Point> = {
  type: 'FeatureCollection',
  features: [...whaleSightings, ...turtleSightings, ...dolphinSightings],
};

// --- Protected Zones (Polygons) ---
// Kept at two zones; relocated to Okinawa waters.
// Ring coordinates are closed (last = first).
export const protectedZones: FeatureCollection<Polygon> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Southern Reef Conservation Area', protection_level: 'High' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [127.55, 26.15], [127.65, 26.15], [127.65, 26.22], [127.55, 26.22], [127.55, 26.15]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'East Offshore Breeding Ground', protection_level: 'Medium' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [127.88, 26.35], [128.00, 26.35], [128.00, 26.45], [127.88, 26.45], [127.88, 26.35]
        ]]
      }
    }
  ]
};

// --- Observation Routes (Lines) ---
// Adjusted: One route connects Whale sighting at (128.45, 26.05)
// to Dolphin sighting at (127.45, 27.05)

// --- Observation Routes (Lines) ---
// Two example routes centered on the requested species locations.
// --- Observation Routes (Lines) ---
// Longer, more natural-looking patrol/survey tracks
export const observationRoutes: FeatureCollection<LineString> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        species: "whales",
        route_name: "Whales – Offshore Migration Track",
        name: "Whales – Offshore Migration Track",
      },
      geometry: {
        type: "LineString",
       coordinates: [
          // Long sweeping offshore route south → north
          [128.35, 25.85],
          [128.38, 25.92],
          [128.42, 26.00],
          [128.45, 26.05], // given center point
          [128.50, 26.12],
          [128.55, 26.18],
          [128.60, 26.25],
          [128.65, 26.32],
          [128.70, 26.38],
          [128.74, 26.45],
          [128.78, 26.52],
          [128.82, 26.60],
          [128.85, 26.68],
          [128.88, 26.75],
        ],
      },
    },
    {
      type: "Feature",
      properties: {
        species: "dolphins",
        route_name: "Dolphins – Northern Bay Survey",
        name: "Dolphins – Northern Bay Survey",
      },
      geometry: {
        type: "LineString",
        coordinates: [
          // Start west of center
          [127.40, 27.00],
          [127.42, 27.03],
          [127.45, 27.05], // given center point
          [127.48, 27.08],
          [127.52, 27.10],
          [127.55, 27.12],
          [127.60, 27.08],
          [127.62, 27.05],
          [127.58, 27.00],
        ],
      },
    },
  ],
};



// --- Combined Data for AI Context ---
export const allMapData = {
  speciesSightings,
  protectedZones,
  observationRoutes
};
