export type OverlayState = {
  whales: boolean;
  turtles: boolean;
  dolphins: boolean;
  protectedZones: boolean;
  observationRoutes: boolean;
};

export type Species = 'whales' | 'turtles' | 'dolphins';

export type UserPolygon = {
  coordinates: number[][];
  name: string;
  message: string;
  /** Assigned on the client when the area is added to the map. */
  id?: string;
  /** Display color, assigned on the client so it stays stable when other areas are removed. */
  color?: string;
};

export type AIResponse = {
  question: string;
  answer: string;
  error?: string;
  polygonData?: UserPolygon;
};
