

import { GoogleGenAI } from "@google/genai";
import { ATTACK_KINDS, GEMINI_MODEL_NAME, SYSTEM_INSTRUCTION_IDENTIFY_ATTACK } from '../constants';

export const identifyAttackKind = async (situation: string): Promise<string | null> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Please ensure it's set in your environment.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: situation,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_IDENTIFY_ATTACK,
        temperature: 0.2, // Keep temperature low for more deterministic classification
        topP: 0.9,
        topK: 1, // Only consider the most probable token
      },
    });

    const identifiedText = response.text?.trim();
    if (!identifiedText) {
      return null;
    }

    // Check if the identified text matches any known attack display names
    const matchedAttack = Object.values(ATTACK_KINDS).find(
      (attack) => attack.displayName.toLowerCase() === identifiedText.toLowerCase()
    );

    return matchedAttack ? matchedAttack.displayName : null;

  } catch (error) {
    console.error("Error calling Gemini API for attack identification:", error);
    throw new Error(`Failed to identify attack kind: ${error instanceof Error ? error.message : String(error)}`);
  }
};
