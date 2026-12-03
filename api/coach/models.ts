// TEMPORARY diagnostic endpoint: lists Gemini model names this API key can use for generateContent.
// Returns model names only (never the key). Remove after choosing the fallback models.
import { GoogleGenAI } from '@google/genai';
import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';

export default async function handler(_req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json({ error: 'no key' });
    return;
  }
  try {
    const ai = new GoogleGenAI({ apiKey });
    const pager = await ai.models.list({ config: { pageSize: 200 } });
    const names: string[] = [];
    for await (const m of pager) {
      const actions = (m as { supportedActions?: string[] }).supportedActions ?? [];
      if (actions.includes('generateContent')) names.push(String(m.name));
    }
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ count: names.length, models: names });
  } catch (error) {
    res.status(200).json({ error: error instanceof Error ? error.message.slice(0, 300) : String(error) });
  }
}
