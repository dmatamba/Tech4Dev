import { GoogleGenAI, Type } from "@google/genai";
import { Mobilizer } from "../types";

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateSyntheticMobilizers = async (count: number): Promise<Partial<Mobilizer>[]> => {
  const ai = getAiClient();
  if (!ai) return [];

  const prompt = `Génère ${count} profils fictifs de mobilisateurs sociaux pour la République Démocratique du Congo.
  Utilise des noms congolais réalistes (prénoms francophones ou locaux, noms de famille variés selon les régions).
  Répartis-les aléatoirement à travers les 26 provinces de la RDC (ex: Kinshasa, Nord-Kivu, Haut-Katanga, Kongo-Central, Kasaï, Ituri, Tshopo, Lualaba, etc.).
  Assure un mélange équilibré de genres (Homme/Femme) et de statuts (Actif/Inactif).
  Utilise une structure réaliste pour Zone de santé, Aire de santé et Village correspondant à la province choisie.
  Le numéro de téléphone doit être au format +243...
  Retourne UNIQUEMENT du JSON valide.`;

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
            required: ["firstName", "lastName", "province", "healthZone", "healthArea", "village", "phoneNumber", "hasMobileAccount", "gender", "status"]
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
  if (!ai) return "Impossible de contacter l'IA pour l'analyse.";

  // Summarize data to save tokens
  const summary = mobilizers.map(m => ({
    p: m.province,
    z: m.healthZone,
    g: m.gender,
    s: m.status,
    hasAccount: m.hasMobileAccount
  }));

  const prompt = `Analyse cette liste simplifiée de mobilisateurs sociaux (p=Province, z=Zone, g=Genre, s=Statut, hasAccount=MobileMoney).
  Donne-moi 3 points clés sur :
  1. La couverture géographique à travers les provinces de la RDC.
  2. La parité (Genre).
  3. L'efficacité opérationnelle (Statut & Mobile Money).
  Suggère 2 actions prioritaires pour améliorer la couverture nationale.
  Réponds en Français, format Markdown, concis.
  Données: ${JSON.stringify(summary)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Pas d'analyse disponible.";
  } catch (error) {
    console.error("Error analyzing coverage:", error);
    return "Erreur lors de l'analyse.";
  }
};