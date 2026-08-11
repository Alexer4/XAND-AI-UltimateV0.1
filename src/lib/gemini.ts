import { GoogleGenAI } from "@google/genai";

/**
 * Cliente do Google Gemini — Xand Core Intelligence
 *
 * Inicializa o modelo generativo usando a variável de ambiente GOOGLE_API_KEY.
 * Modelo: gemini-3.6-flash (otimizado para respostas rápidas e JSON estruturado).
 *
 * Usa o SDK oficial @google/genai (Google Gen AI SDK). O antigo
 * @google/generative-ai foi descontinuado em 30/11/2025 e não suporta as
 * novas chaves de autenticação ("AQ." Auth keys) emitidas pelo AI Studio.
 *
 * Fundamentação teórica:
 * - Holmes et al. (2019): IA na educação deve ser transparente, adaptativa e baseada em evidências.
 * - Russell & Norvig (2021): Agentes inteligentes percebem o ambiente e agem de forma autônoma.
 */

const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.warn(
    "[Xand.Core] GOOGLE_API_KEY não encontrada. O Xand Core operará em modo fallback (planos estáticos)."
  );
}

const genAI = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

export const MODEL_NAME = "gemini-3.6-flash";

const GENERATION_CONFIG = {
  temperature: 0.7,
  topP: 0.9,
  responseMimeType: "application/json" as const,
};

/**
 * Gera conteúdo via Gemini com saída JSON estrita.
 * Recebe os prompts (system + user) e retorna o texto bruto da resposta.
 */
export async function generateContent(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  if (!genAI) {
    throw new Error("Gemini indisponível: GOOGLE_API_KEY não configurada.");
  }

  const result = await genAI.models.generateContent({
    model: MODEL_NAME,
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      ...GENERATION_CONFIG,
    },
  });

  return result.text ?? "";
}

/**
 * Verifica se o Xand Core (IA generativa) está disponível.
 * Retorna false se a API Key não estiver configurada.
 */
export function isXandCoreAvailable(): boolean {
  return genAI !== null;
}
