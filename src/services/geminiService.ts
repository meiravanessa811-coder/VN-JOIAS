import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getBotResponse(userQuestion: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Você é um assistente virtual da VN Joias. 
      Responda às perguntas dos clientes de forma profissional, elegante e prestativa.
      Use o seguinte contexto sobre a loja se necessário: ${context}
      
      Pergunta do cliente: ${userQuestion}`,
    });
    return response.text || "Desculpe, não consegui processar sua pergunta agora. Por favor, tente novamente mais tarde.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Ocorreu um erro ao processar sua pergunta. Por favor, entre em contato conosco diretamente.";
  }
}
