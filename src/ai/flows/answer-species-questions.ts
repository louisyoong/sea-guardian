'use server';

/**
 * @fileOverview A flow that answers questions about species sightings and protected areas.
 *
 * - answerSpeciesQuestion - A function that answers questions about species sightings and protected areas.
 * - AnswerSpeciesQuestionInput - The input type for the answerSpeciesQuestion function.
 * - AnswerSpeciesQuestionOutput - The return type for the answerSpeciesQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerSpeciesQuestionInputSchema = z.object({
  question: z.string().describe('The question about species sightings or protected areas.'),
  mapData: z.string().describe('GeoJSON data for the map including species sightings and protected areas.'),
});
export type AnswerSpeciesQuestionInput = z.infer<typeof AnswerSpeciesQuestionInputSchema>;

const AnswerSpeciesQuestionOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the question.'),
});
export type AnswerSpeciesQuestionOutput = z.infer<typeof AnswerSpeciesQuestionOutputSchema>;

export async function answerSpeciesQuestion(input: AnswerSpeciesQuestionInput): Promise<AnswerSpeciesQuestionOutput> {
  return answerSpeciesQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerSpeciesQuestionPrompt',
  input: {schema: AnswerSpeciesQuestionInputSchema},
  output: {schema: AnswerSpeciesQuestionOutputSchema},
  prompt: `You are a marine biologist expert. Use the provided map data to answer the following question about species sightings and protected areas:

Question: {{{question}}}

Map Data: {{{mapData}}}

Answer:`,
});

const answerSpeciesQuestionFlow = ai.defineFlow(
  {
    name: 'answerSpeciesQuestionFlow',
    inputSchema: AnswerSpeciesQuestionInputSchema,
    outputSchema: AnswerSpeciesQuestionOutputSchema,
  },
  async input => {
  const {output} = await prompt(input);   // calls the model
  return output!;                          // { answer: string }
}
);
