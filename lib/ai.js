import Groq from "groq";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODEL = "llama-3.3-70b-versatile";

/**
 * Single completion call.
 * @param {string} system
 * @param {string|Array} userContent
 * @param {object} options
 * @returns {Promise<string>}
 */
export async function complete(system, userContent, options = {}) {
  const messages = [
    { role: "system", content: system },
    {
      role: "user",
      content: typeof userContent === "string" ? userContent : JSON.stringify(userContent),
    },
  ];

  const res = await groq.chat.completions.create({
    model: MODEL,
    messages,
    temperature: options.temperature ?? 0.3,
    max_tokens: options.maxTokens ?? 4096,
    response_format: options.json ? { type: "json_object" } : undefined,
  });

  return res.choices[0].message.content;
}

/**
 * JSON completion — parses and returns the object.
 * @param {string} system
 * @param {string} userContent
 * @param {object} options
 * @returns {Promise<object>}
 */
export async function completeJSON(system, userContent, options = {}) {
  const text = await complete(system, userContent, { ...options, json: true });
  try {
    return JSON.parse(text);
  } catch {
    // Strip markdown fences if model wrapped it
    const clean = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(clean);
  }
}

/**
 * Multi-turn chat completion.
 * @param {Array<{role,content}>} messages
 * @param {object} options
 * @returns {Promise<string>}
 */
export async function chat(messages, options = {}) {
  const res = await groq.chat.completions.create({
    model: MODEL,
    messages,
    temperature: options.temperature ?? 0.5,
    max_tokens: options.maxTokens ?? 2048,
  });

  return res.choices[0].message.content;
}
