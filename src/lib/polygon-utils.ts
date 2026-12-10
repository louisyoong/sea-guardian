/**
 * Utility functions for creating geometric shapes on maps
 */

export interface Coordinate {
  lat: number;
  lng: number;
}

/** Colors cycled through for user-created areas (shared by sidebar and maps). */
export const USER_POLYGON_COLORS = [
  "#ff6b6b",
  "#4ecdc4",
  "#45b7d1",
  "#96ceb4",
  "#feca57",
];

/**
 * Center of a closed [lng, lat] ring (ignores the duplicated closing point).
 */
export function polygonCenter(coordinates: number[][]): Coordinate {
  const ring =
    coordinates.length > 1 &&
    coordinates[0][0] === coordinates[coordinates.length - 1][0] &&
    coordinates[0][1] === coordinates[coordinates.length - 1][1]
      ? coordinates.slice(0, -1)
      : coordinates;
  const sum = ring.reduce(
    (acc, [lng, lat]) => ({ lat: acc.lat + lat, lng: acc.lng + lng }),
    { lat: 0, lng: 0 }
  );
  return { lat: sum.lat / ring.length, lng: sum.lng / ring.length };
}

/** "26.185°N, 127.600°E" */
export function formatCoordinate({ lat, lng }: Coordinate, digits = 3): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(digits)}°${latDir}, ${Math.abs(lng).toFixed(digits)}°${lngDir}`;
}

/**
 * Creates a circular polygon around a center point
 * @param center - The center coordinates
 * @param radiusKm - Radius in kilometers
 * @param points - Number of points to create the circle (default: 16)
 * @returns Array of [lng, lat] coordinate pairs
 */
export function createCircularPolygon(
  center: Coordinate,
  radiusKm: number = 5.5,
  points: number = 16
): number[][] {
  const coordinates: number[][] = [];
  const radiusDegrees = radiusKm / 111; // Approximate conversion: 1 degree ≈ 111 km
  
  for (let i = 0; i <= points; i++) {
    const angle = (i * 2 * Math.PI) / points;
    const lng = center.lng + radiusDegrees * Math.cos(angle);
    const lat = center.lat + radiusDegrees * Math.sin(angle);
    coordinates.push([lng, lat]);
  }
  
  return coordinates;
}

/**
 * Parses coordinate strings from user input
 * @param input - User input string
 * @returns Parsed coordinates or null if not found
 */
export function parseCoordinates(input: string): Coordinate | null {
  // Remove extra whitespace and normalize
  const normalized = input.toLowerCase().trim();
  
  // Pattern 1: "lat: 26.185, lng: 127.6" or "latitude: 26.185, longitude: 127.6"
  const latLngPattern = /(?:lat|latitude)[:\s]+([+-]?\d+\.?\d*)[,\s]+(?:lng|lng|longitude)[:\s]+([+-]?\d+\.?\d*)/i;
  const latLngMatch = normalized.match(latLngPattern);
  if (latLngMatch) {
    return {
      lat: parseFloat(latLngMatch[1]),
      lng: parseFloat(latLngMatch[2])
    };
  }
  
  // Pattern 2: "26.185, 127.6" (lat, lng order)
  const commaPattern = /([+-]?\d+\.?\d*)[,\s]+([+-]?\d+\.?\d*)/;
  const commaMatch = normalized.match(commaPattern);
  if (commaMatch) {
    const lat = parseFloat(commaMatch[1]);
    const lng = parseFloat(commaMatch[2]);
    
    // Basic validation: lat should be between -90 and 90, lng between -180 and 180
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }
  
  // Pattern 3: "127.6, 26.185" (lng, lat order) - check if first number is larger
  if (commaMatch) {
    const first = parseFloat(commaMatch[1]);
    const second = parseFloat(commaMatch[2]);
    
    // If first number is larger than second and both are reasonable coordinates
    if (first > second && first >= -180 && first <= 180 && second >= -90 && second <= 90) {
      return { lat: second, lng: first };
    }
  }
  
  return null;
}

/**
 * Generates a descriptive name for a polygon based on coordinates
 * @param center - Center coordinates
 * @param context - Additional context from user prompt
 * @returns Descriptive name
 */
export function generatePolygonName(center: Coordinate, context?: string): string {
  const latDir = center.lat >= 0 ? 'N' : 'S';
  const lngDir = center.lng >= 0 ? 'E' : 'W';
  
  const latStr = Math.abs(center.lat).toFixed(3);
  const lngStr = Math.abs(center.lng).toFixed(3);
  
  if (context && context.toLowerCase().includes('marine')) {
    return `Marine Area ${latStr}°${latDir}, ${lngStr}°${lngDir}`;
  } else if (context && context.toLowerCase().includes('conservation')) {
    return `Conservation Zone ${latStr}°${latDir}, ${lngStr}°${lngDir}`;
  } else {
    return `Area of Interest ${latStr}°${latDir}, ${lngStr}°${lngDir}`;
  }
}
