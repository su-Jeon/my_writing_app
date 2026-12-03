import type { CoachResponse } from './coach.js';

/** Minimal shapes of Vercel's Node.js request/response (avoids an extra @vercel/node dependency). */
export interface VercelLikeRequest {
  method?: string;
  body?: unknown;
}

export interface VercelLikeResponse {
  status(code: number): VercelLikeResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

/** Wraps a coach handler as a Vercel serverless function (POST only). */
export function createCoachHandler(run: (body: unknown) => Promise<CoachResponse>) {
  return async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    const result = await run(req.body);
    res.setHeader('X-Coach-Source', result.source);
    if (result.error) res.setHeader('X-Coach-Error', result.error);
    if (result.model) res.setHeader('X-Coach-Model', result.model);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  };
}
