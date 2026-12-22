// One way to call Gemini's generateContent for every route.
const axios = require('axios');

const modelUrl = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// Gemini answers 503 "high demand" for short spells (a third of calls on a bad day),
// and may split one answer across several parts: retry, and join every text part.
const RETRY_DELAYS_MS = [800, 1600];

/** Returns the answer's text ('' if Gemini gave none). Throws on HTTP errors once retries run out. */
async function generateText(url, body, timeout) {
  for (let attempt = 0; ; attempt++) {
    try {
      const { data } = await axios.post(url, body, {
        // Key in a header, not the URL, so it never shows up in logs
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        timeout,
      });
      const candidate = data?.candidates?.[0];
      if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
        console.warn(`Gemini stopped early: ${candidate.finishReason}`);
      }
      return (candidate?.content?.parts ?? [])
        .filter((p) => !p.thought)
        .map((p) => p.text ?? '')
        .join('')
        .trim();
    } catch (err) {
      if (err.response?.status === 503 && attempt < RETRY_DELAYS_MS.length) {
        await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      throw err;
    }
  }
}

/** Parses a JSON answer, also when Gemini wrapped it in a ``` fence. Throws if it is not JSON. */
function parseJsonAnswer(text) {
  let json = text.trim();
  const fence = json.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) json = fence[1].trim();
  else if (json.startsWith('```')) json = json.replace(/^```(?:json)?\s*\n?/, '').trim();
  return JSON.parse(json);
}

module.exports = { modelUrl, generateText, parseJsonAnswer };
