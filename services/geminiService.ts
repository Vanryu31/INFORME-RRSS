
import { GoogleGenAI, Type } from "@google/genai";
import { PlatformData, AIAnalysis, SocialMetric, AudienceData, PostMetric } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSocialData = async (data: PlatformData): Promise<AIAnalysis> => {
  const prompt = `Analiza los datos de ${data.platform} (${data.period}). 
  Métricas: ${JSON.stringify(data.metrics)}
  
  Presta especial atención a la relación entre Visualizaciones, Clics en el enlace y Visitas al perfil.
  Genera un informe profesional en español:
  1. Resumen ejecutivo.
  2. Fortalezas.
  3. Debilidades.
  4. 5 recomendaciones.
  5. Mejor horario de publicación.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          bestTime: { type: Type.STRING }
        },
        required: ["summary", "strengths", "weaknesses", "recommendations", "bestTime"]
      }
    }
  });

  return JSON.parse(response.text) as AIAnalysis;
};

export const analyzeSocialImage = async (base64Image: string, platform: string): Promise<SocialMetric> => {
  const imagePart = { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] || base64Image } };
  const textPart = { text: `Analiza esta captura de pantalla de métricas de ${platform} (Meta Business Suite). Extrae los valores numéricos de alcance (reach), impresiones (impressions), interacciones (engagement), me gusta (likes), comentarios (comments), veces compartido (shares), nuevos seguidores (followersGained), clics en el enlace (linkClicks) y visitas al perfil (profileVisits). Si un valor no aparece, usa 0. Devuelve JSON.` };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reach: { type: Type.NUMBER },
          impressions: { type: Type.NUMBER },
          engagement: { type: Type.NUMBER },
          likes: { type: Type.NUMBER },
          comments: { type: Type.NUMBER },
          shares: { type: Type.NUMBER },
          followersGained: { type: Type.NUMBER },
          linkClicks: { type: Type.NUMBER },
          profileVisits: { type: Type.NUMBER }
        }
      }
    }
  });

  return { date: new Date().toLocaleDateString('es-ES') + " (Captura)", ...JSON.parse(response.text) };
};

export const analyzeAudienceImage = async (base64Image: string): Promise<AudienceData> => {
  const imagePart = { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] || base64Image } };
  const textPart = { text: `Extrae los datos de audiencia de esta captura de pantalla de Meta Business Suite. Necesito: 
  1. Demografía (Edad y sexo).
  2. Principales Ciudades.
  3. Principales Países.
  Devuelve JSON.` };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          demographics: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.NUMBER } } } },
          topCities: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, value: { type: Type.NUMBER } } } },
          topCountries: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, value: { type: Type.NUMBER } } } }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const analyzeContentImage = async (base64Image: string): Promise<PostMetric[]> => {
  const imagePart = { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] || base64Image } };
  const textPart = { text: `Analiza esta captura de pantalla de Meta Business Suite (Lista de publicaciones). 
  EXTRACCIÓN OBLIGATORIA:
  1. Identifica el icono de plataforma (Facebook o Instagram) para cada fila.
  2. Lee la descripción del post (si está vacía, pon "Sin descripción").
  3. Lee el alcance (reach).
  4. Lee la fecha.
  5. Clasifica el tipo de post (Reel, Imagen, Video, etc).
  
  Devuelve un ARRAY de objetos JSON. Sé muy preciso con el campo 'platform'.` };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            rank: { type: Type.NUMBER },
            type: { type: Type.STRING },
            reach: { type: Type.NUMBER },
            engagement: { type: Type.NUMBER },
            likes: { type: Type.NUMBER },
            date: { type: Type.STRING },
            description: { type: Type.STRING },
            platform: { type: Type.STRING }
          },
          required: ["platform", "reach", "description"]
        }
      }
    }
  });
  
  const rawData = response.text;
  try {
    return JSON.parse(rawData);
  } catch (e) {
    console.error("Error parseando respuesta de IA:", rawData);
    return [];
  }
};
