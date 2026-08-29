'use server';
/**
 * @fileOverview An AI agent that provides suggestions on how to adjust a cat food recipe to better meet nutritional needs.
 *
 * - optimizeRecipeWithAI - A function that takes a recipe and nutritional goals as input and returns AI-driven suggestions for optimizing the recipe.
 * - OptimizeRecipeWithAIInput - The input type for the optimizeRecipeWithAI function.
 * - OptimizeRecipeWithAIOutput - The return type for the optimizeRecipeWithAI function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeRecipeWithAIInputSchema = z.object({
  recipe: z.string().describe('The current cat food recipe as a text string.'),
  objectives: z.string().describe('The nutritional objectives for the recipe, e.g., "increase protein content".'),
  constraints: z.string().describe('Any constraints to consider when optimizing the recipe, e.g., "maintain current calorie count".'),
});
export type OptimizeRecipeWithAIInput = z.infer<typeof OptimizeRecipeWithAIInputSchema>;

const OptimizeRecipeWithAIOutputSchema = z.object({
  suggestions: z.string().describe('AI-driven suggestions for optimizing the recipe to meet the specified objectives and constraints.'),
});
export type OptimizeRecipeWithAIOutput = z.infer<typeof OptimizeRecipeWithAIOutputSchema>;

export async function optimizeRecipeWithAI(input: OptimizeRecipeWithAIInput): Promise<OptimizeRecipeWithAIOutput> {
  return optimizeRecipeWithAIFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeRecipeWithAIPrompt',
  input: {schema: OptimizeRecipeWithAIInputSchema},
  output: {schema: OptimizeRecipeWithAIOutputSchema},
  prompt: `You are an AI assistant specialized in optimizing cat food recipes to meet specific nutritional goals. Cats are obligate carnivores and have unique needs like taurine, arachidonic acid, and pre-formed vitamin A.

  Based on the current recipe, the objectives, and the constraints, provide clear and actionable suggestions on how to adjust the recipe to better meet the cat's nutritional needs.

Current Recipe: {{{recipe}}}
Objectives: {{{objectives}}}
Constraints: {{{constraints}}}

Suggestions:`,
});

const optimizeRecipeWithAIFlow = ai.defineFlow(
  {
    name: 'optimizeRecipeWithAIFlow',
    inputSchema: OptimizeRecipeWithAIInputSchema,
    outputSchema: OptimizeRecipeWithAIOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
