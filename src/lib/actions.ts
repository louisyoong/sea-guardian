'use server';

import { answerSpeciesQuestion } from '@/ai/flows/answer-species-questions';
import { allMapData } from '@/lib/map-data';

export async function askAI(
  prevState: {
    question?: string;
    answer?: string;
    error?: string;
  } | null,
  formData: FormData
) {
  const question = formData.get('question') as string;
  if (!question || question.trim().length < 10) {
    return {
      answer: '',
      question: '',
      error: 'Please enter a question with at least 10 characters.',
    };
  }

  try {
    const mapDataString = JSON.stringify(allMapData);
    const result = await answerSpeciesQuestion({
      question,
      mapData: mapDataString,
    });
    return { question, answer: result.answer, error: undefined };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      question,
      answer: '',
      error: `Sorry, I could not answer the question. ${errorMessage}`,
    };
  }
}
