import dotenv from 'dotenv';
dotenv.config();

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = process.env.OPENROUTER_API_KEY;
if (!API_KEY) {
  throw new Error('OPENROUTER_API_KEY not set in environment');
}

export type ORMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export async function callOpenRouter(
  model: string,
  messages: ORMessage[],
  opts?: { temperature?: number; stream?: boolean },
) {
  const body = {
    model,
    messages,
    temperature: opts?.temperature ?? 0.2,
    stream: !!opts?.stream,
  };

  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${txt}`);
  }

  const data = await res.json();
  const choice = data?.choices?.[0];
  const msg = choice?.message ?? choice?.text ?? null;

  return { raw: data, message: msg };
}
