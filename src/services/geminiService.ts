import { GoogleGenAI, Type } from "@google/genai";
import type { Mobilizer } from "../types";

const getAiClient = () => {
  // En production, utiliser import.meta.env.VITE_API_KEY si vous passez par Vite pour les envs client-side,
  // ou process.env.API_KEY si défini via define dans vite.config.ts
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.warn("API_KEY is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSyntheticMobilizers = async (count: number): Promise<Partial<Mobilizer>[]> => {
  const ai = getAiClient();
  if (!ai) return [];

  const prompt = `Génère ${count} profils fictifs de mobilisateurs sociaux pour la République Démocratique du Congo.
  Utilise des noms congolais réalistes.
  Répartis-les aléatoirement à travers les 26 provinces de la RDC.
  Format JSON uniquement.
  Structure attendue pour chaque item: firstName, lastName, province, healthZone, healthArea, village, phoneNumber (+243...), gender (M/F), status (ACTIF/INACTIF).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              province: { type: Type.STRING },
              healthZone: { type: Type.STRING },
              healthArea: { type: Type.STRING },
              village: { type: Type.STRING },
              phoneNumber: { type: Type.STRING },
              hasMobileAccount: { type: Type.BOOLEAN },
              gender: { type: Type.STRING, enum: ["M", "F"] },
              status: { type: Type.STRING, enum: ["ACTIF", "INACTIF", "SUSPENDU"] },
              startDate: { type: Type.STRING }
            },
            required: ["firstName", "lastName", "province", "healthZone", "healthArea", "village", "phoneNumber", "gender", "status"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Partial<Mobilizer>[];
    }
    return [];
  } catch (error) {
    console.error("Error generating mobilizers:", error);
    return [];
  }
};

export const analyzeCoverage = async (mobilizers: Mobilizer[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Analyse impossible : Clé API manquante.";

  const summary = mobilizers.map(m => ({
    p: m.province,
    z: m.healthZone,
    g: m.gender,
    s: m.status
  }));

  const prompt = `Analyse cette liste de mobilisateurs RDC (p=Province, z=Zone).
  Donne 3 insights courts sur la couverture et la parité.
  Réponds en Français, format Markdown.
  Données: ${JSON.stringify(summary).substring(0, 10000)}`; // Limite pour éviter trop de tokens

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Pas d'analyse disponible.";
  } catch (error) {
    console.error("Error analyzing coverage:", error);
    return "Erreur lors de l'analyse IA.";
  }
};