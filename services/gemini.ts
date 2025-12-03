import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// Initialize the API client
const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export interface ImageInput {
  inlineData: {
    data: string;
    mimeType: string;
  }
}

export const solvePhysicsProblem = async (problemText: string, image?: ImageInput): Promise<string> => {
  if (!apiKey) {
    throw new Error("Clave API no encontrada. Por favor configure process.env.API_KEY.");
  }

  try {
    const parts: any[] = [];
    
    // Add image first if available
    if (image) {
      parts.push(image);
    }
    
    // Add text prompt
    if (problemText) {
      parts.push({ text: problemText });
    }

    if (parts.length === 0) {
      throw new Error("Por favor ingresa texto o sube una imagen.");
    }

    // Using gemini-3-pro-preview for superior STEM reasoning capabilities
    // Switching to models.generateContent with proper parts structure
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No se pudo generar una solución. Inténtalo de nuevo.");
    }
    return text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(
      error.message || "Ocurrió un error al contactar al experto en Física."
    );
  }
};