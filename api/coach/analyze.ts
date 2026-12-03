import { analyzeWriting } from '../_lib/coach.js';
import { createCoachHandler } from '../_lib/http.js';

// Gemini gets a 25s budget (api/_lib/coach.ts); leave headroom so the platform never returns 504.
export const config = { maxDuration: 40 };

export default createCoachHandler(analyzeWriting);
