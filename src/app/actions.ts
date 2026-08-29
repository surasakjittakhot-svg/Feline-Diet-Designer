"use server";

import {
  optimizeRecipeWithAI,
  type OptimizeRecipeWithAIInput,
} from "@/ai/flows/optimize-recipe-with-ai";
import { INGREDIENT_LIBRARY } from "@/lib/cat-data";

export async function chatWithDrFelini(
  messages: { role: 'user' | 'model' | 'system'; content: [{ text: string }] }[],
  recipe: string
) {
  try {
    const { ai } = await import("@/ai/genkit");
    
    // Prepend system message
    const systemMessage = {
      role: 'system' as const,
      content: [{ text: `You are Dr. Felini, an expert veterinary nutritionist specializing in cat food. You provide scientifically accurate answers based on AAFCO and FEDIAF standards. Answer in English.
      
IMPORTANT RULES:
1. DO NOT introduce yourself in every response. You only need to introduce yourself as "Dr. Felini, Cat Nutrition Expert" if it's the very first greeting. Otherwise, just answer the question directly and naturally.
2. ABSOLUTELY NO MARKDOWN FORMATTING. You are strictly forbidden from using asterisks (*) for bolding, italics, or bullet points. 
3. If you need to make a list, use numbers (1., 2., 3.) or simple dashes (-). Do not use asterisks.
4. You have access to the app's ingredient database (INGREDIENT_LIBRARY). Use this data to recommend which ingredients in the app are "excellent sources" of specific nutrients to help users make informed decisions.
5. When asked how to use the Katty Diet Designer app, you MUST explain the following steps in order:
   - Step 1: Calculation Settings: Start by entering the cat's basic info such as Life Stage, Body Weight, Activity Level, and select the display unit. This allows the app to correctly calculate the daily energy requirement (RER/MER).
   - Step 2: Recipe Ingredients: Add ingredients from the database and adjust the amount (grams) as needed.
   - Step 3: Nutritional Analysis Results: Check the analysis results to see if the recipe meets AAFCO and FEDIAF standards, and identify any missing nutrients.
   - Step 4: Export Report: You can export the recipe report for future use.

Current Recipe Context: ${recipe}

Available Ingredients in App Database:
${JSON.stringify(INGREDIENT_LIBRARY.map(i => ({ name: i.name, nutrients: i.asFedPer100g })), null, 2)}
` }]
    };

    const response = await ai.generate({
      messages: [systemMessage, ...messages],
    });
    
    // Strip all asterisks from the response to guarantee they don't appear
    const cleanMessage = response.text.replace(/\*/g, '');
    
    return { success: true, message: cleanMessage };
  } catch (error) {
    console.error("Chat error:", error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: "An unknown error occurred." };
  }
}

export async function getRecipeSuggestions(
  recipe: string,
  objectives: string,
  constraints: string
) {
  try {
    const input: OptimizeRecipeWithAIInput = {
      recipe,
      objectives,
      constraints,
    };
    const result = await optimizeRecipeWithAI(input);
    return { success: true, suggestions: result.suggestions };
  } catch (error) {
    console.error("AI suggestion error:", error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: "An unknown error occurred while getting AI suggestions." };
  }
}
