
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully,
  // but for this context, throwing an error is fine.
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = 'gemini-2.5-flash';

interface ImagePart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

export const solveMathProblem = async (prompt: string, imagePart?: ImagePart): Promise<string> => {
  try {
    const parts: any[] = [{ text: prompt }];
    if (imagePart) {
      parts.push(imagePart);
    }
    
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: {
        systemInstruction: "You are a friendly and expert math tutor. Your goal is to provide a clear, step-by-step solution to the user's math problem. If the question is from an image, analyze the image carefully. If the question is unclear or ambiguous, ask for clarification. Format your response using markdown for readability, especially for mathematical expressions and equations. Use headings, lists, and code blocks for formulas.",
        temperature: 0.2,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `An error occurred while communicating with the AI model: ${error.message}`;
    }
    return "An unknown error occurred while trying to get a solution.";
  }
};
