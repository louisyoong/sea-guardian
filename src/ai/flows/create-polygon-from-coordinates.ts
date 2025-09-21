'use server';

/**
 * @fileOverview A flow that creates polygon data from latitude and longitude coordinates provided by the user.
 * This allows users to prompt the AI with coordinates and have circular polygons displayed on the map.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { parseCoordinates, createCircularPolygon, generatePolygonName } from '@/lib/polygon-utils';

const CreatePolygonInputSchema = z.object({
  userPrompt: z.string().describe('The user prompt that may contain latitude and longitude coordinates.'),
});
export type CreatePolygonInput = z.infer<typeof CreatePolygonInputSchema>;

const CreatePolygonOutputSchema = z.object({
  hasCoordinates: z.boolean().describe('Whether the prompt contains valid coordinates.'),
  coordinates: z.array(z.array(z.number())).optional().describe('Array of [lng, lat] coordinate pairs for the polygon.'),
  polygonName: z.string().optional().describe('A descriptive name for the polygon.'),
  message: z.string().describe('A message explaining what was found or created.'),
});
export type CreatePolygonOutput = z.infer<typeof CreatePolygonOutputSchema>;

export async function createPolygonFromCoordinates(input: CreatePolygonInput): Promise<CreatePolygonOutput> {
  return createPolygonFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createPolygonPrompt',
  input: {schema: CreatePolygonInputSchema},
  output: {schema: CreatePolygonOutputSchema},
  prompt: `You are a marine mapping expert. Analyze the user prompt to extract latitude and longitude coordinates and create circular polygon data.

User Prompt: {{{userPrompt}}}

Instructions:
1. Look for latitude and longitude coordinates in the prompt. They may be in various formats:
   - Decimal degrees: "26.185, 127.6" or "lat: 26.185, lng: 127.6"
   - Degrees with direction: "26°11'06"N, 127°36'00"E"
   - Simple numbers that could be coordinates

2. If you find coordinates, create a CIRCULAR polygon by:
   - Using the coordinates as the center point
   - Creating a perfect circle with radius of 5.5km (approximately 0.05 degrees)
   - Generate 16 points around the circle for smooth appearance
   - Format coordinates as [lng, lat] pairs (longitude first, then latitude)

3. Generate a descriptive name for the polygon based on the context

4. If no valid coordinates are found, set hasCoordinates to false

5. Always provide a helpful message explaining what you found or why coordinates couldn't be extracted

Example circular polygon format for center coordinates [127.6, 26.185]:
The AI should create a perfect circle with 16 points around the center, each point calculated using trigonometry to ensure a smooth circular appearance.

Response:`,
});

const createPolygonFlow = ai.defineFlow(
  {
    name: 'createPolygonFlow',
    inputSchema: CreatePolygonInputSchema,
    outputSchema: CreatePolygonOutputSchema,
  },
  async input => {
    // First try to parse coordinates using our utility function
    const coordinates = parseCoordinates(input.userPrompt);
    
    if (coordinates) {
      // Create a perfect circular polygon
      const polygonCoords = createCircularPolygon(coordinates, 5.5, 16);
      const polygonName = generatePolygonName(coordinates, input.userPrompt);
      
      return {
        hasCoordinates: true,
        coordinates: polygonCoords,
        polygonName,
        message: `Created circular area around coordinates ${coordinates.lat.toFixed(5)}, ${coordinates.lng.toFixed(5)}`
      };
    }
    
    // If utility function didn't find coordinates, fall back to AI parsing
    const {output} = await prompt(input);
    return output!;
  }
);
