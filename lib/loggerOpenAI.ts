// lib/loggerOpenAI.ts
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Appel OpenAI avec logs et chrono
 * @param messages tableau de messages [{ role, content }]
 * @param options options supplémentaires (temperature, response_format, etc.)
 */
export async function callOpenAIWithLogs(messages: any[], options: any = {}) {
  const start = Date.now();

  console.log("====================================");
  console.log("📤 GPT REQUEST");
  console.log("Messages envoyés :", JSON.stringify(messages, null, 2));
  console.log("Options :", options);

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4.1", // adapte selon ton modèle
      messages,
      ...options,
    });

    const duration = Date.now() - start;
    console.log(`⏱ Temps de requête : ${duration} ms`);
    console.log("📥 GPT RESPONSE");
    console.log(JSON.stringify(response, null, 2));
    console.log("====================================");

    return response;
  } catch (err) {
    const duration = Date.now() - start;
    console.error(`❌ Erreur API (après ${duration} ms) :`, err);
    console.log("====================================");
    throw err;
  }
}
