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
};

export type AIResponse = {
  question: string;
  answer: string;
  error?: string;
  polygonData?: UserPolygon;
};
