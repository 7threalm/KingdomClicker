import { GoogleGenAI } from "@google/genai";
import { GameState, BuildingDef } from "../types";
import { BUILDINGS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_NAME = 'gemini-3-flash-preview';

export const generateAdvisorComment = async (
  gameState: GameState,
  context: 'idle' | 'building_purchased' | 'milestone',
  details?: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "The Royal Advisor is currently on vacation (API Key missing).";
  }

  const buildingSummary = Object.entries(gameState.buildings)
    .map(([id, count]) => {
      const name = BUILDINGS.find(b => b.id === id)?.name || id;
      return `${name}: ${count}`;
    })
    .join(', ');

  const resourceSummary = Object.entries(gameState.resources)
    .map(([key, val]) => `${key}: ${Math.floor(val)}`)
    .join(', ');

  const prompt = `
    You are the Royal Advisor to a new monarch in a medieval city builder game.
    The King/Queen (the player) has:
    - Resources: ${resourceSummary}
    - Buildings: ${buildingSummary || "None yet"}

    Context: ${context}
    Details: ${details || "N/A"}

    Write a SHORT, witty, medieval-styled comment (max 2 sentences).
    If the player just bought something, congratulate them but warn of the responsibility.
    If idle, suggest they click more or buy cheaper buildings if they can afford them.
    Be subservient but occasionally sarcastic about the peasants.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "The Advisor remains silent.";
  } catch (error) {
    console.error("Advisor error:", error);
    return "The Advisor is mumbling incoherently.";
  }
};