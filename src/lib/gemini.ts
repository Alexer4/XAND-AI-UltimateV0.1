import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Cliente do Google Gemini — Xand Core Intelligence
 *
 * Inicializa o modelo generativo usando a variável de ambiente GOOGLE_API_KEY.
 * Modelo: gemini-2.0-flash (otimizado para respostas rápidas e JSON estruturado).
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

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

/**
 * Modelo Gemini 2.0 Flash — rápido, eficiente, com suporte a JSON estrito.
 * Utiliza generationConfig com responseMimeType para garantir saída JSON válida.
 */
export const geminiModel = genAI
  ? genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        responseMimeType: "application/json",
      },
    })
  : null;

/**
 * Verifica se o Xand Core (IA generativa) está disponível.
 * Retorna false se a API Key não estiver configurada.
 */
export function isXandCoreAvailable(): boolean {
  return geminiModel !== null;
}
