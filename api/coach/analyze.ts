import { analyzeWriting } from '../_lib/coach.js';
import { createCoachHandler } from '../_lib/http.js';

// Gemini can take a few seconds to answer; give the function room before it times out.
export const config = { maxDuration: 30 };

export default createCoachHandler(analyzeWriting);
