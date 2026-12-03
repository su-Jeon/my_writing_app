/**
 * Shared Sprout coach logic.
 * Used by both the Vercel serverless functions (api/coach/*.ts)
 * and the local/AI Studio Express server (server.ts).
 *
 * Relative imports use the ".js" extension on purpose: Vercel compiles each
 * TypeScript file to JavaScript, so ".js" is the path that exists at runtime.
 * TypeScript (moduleResolution: bundler) and tsx both map it back to ".ts".
 */
import { GoogleGenAI, ThinkingLevel, Type, type GenerateContentParameters } from '@google/genai';
import { detectPrivacyIssues, PRIVACY_WARNING_EN } from '../../src/utils/privacyCheck.js';
import type { CheckFixResult, CoachFeedback } from '../../src/types.js';

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

/**
 * Models tried in order when the main model is overloaded (503), rate-limited (429), slow or unavailable (404).
 * All names were checked against ListModels for this project's key.
 * Override with GEMINI_FALLBACK_MODELS="model-a,model-b" (empty string = no fallback models).
 */
const FALLBACK_MODELS = (
  process.env.GEMINI_FALLBACK_MODELS ?? 'gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite'
)
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);

const MODEL_CHAIN = [MODEL_NAME, ...FALLBACK_MODELS.filter((m) => m !== MODEL_NAME)];

/** Total time Sprout may wait for Gemini (all attempts) before serving the prepared fallback. */
const GEMINI_BUDGET_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 25000;

/** Longest a single model may hold one attempt, so one slow model cannot use up the whole budget. */
const PER_ATTEMPT_MS = 10000;

/** At most this many passes over the model chain, so a busy period does not flood the API (and hit 429). */
const MAX_PASSES = 3;

/** Pause after pass N is N x this (503 "high demand" spikes are usually short). */
const PASS_PAUSE_MS = 1500;

/** LOW thinking keeps answers fast enough for class. Set GEMINI_THINKING_LEVEL=off to send no thinking config. */
const THINKING_LEVEL = (process.env.GEMINI_THINKING_LEVEL || 'LOW').toUpperCase();

const FORBIDDEN_WORDS_REGEX = /\b(wrong|bad|mistake|mistakes|error|errors)\b/gi;

/** Where the answer came from. Sent as the X-Coach-Source header for easy checking. */
export type CoachSource = 'gemini' | 'fallback-no-key' | 'fallback-error' | 'rule';

export interface CoachResponse {
  status: number;
  body: unknown;
  source: CoachSource;
  /** Short, header-safe reason when Gemini failed (sent as X-Coach-Error). */
  error?: string;
  /** Gemini model that produced the answer (sent as X-Coach-Model). */
  model?: string;
}

function thinkingConfig(): { thinkingConfig?: { thinkingLevel: ThinkingLevel } } {
  if (THINKING_LEVEL === 'OFF') return {};
  const level = (Object.values(ThinkingLevel) as string[]).includes(THINKING_LEVEL)
    ? (THINKING_LEVEL as ThinkingLevel)
    : ThinkingLevel.LOW;
  return { thinkingConfig: { thinkingLevel: level } };
}

/** Header-safe one-line description of a Gemini failure (never includes the API key). */
function describeError(error: unknown): string {
  const status = (error as { status?: unknown } | null)?.status;
  const name = error instanceof Error ? error.name : 'Error';
  let message = error instanceof Error ? error.message : String(error);
  try {
    // Gemini API errors carry a JSON body; keep only its human-readable message.
    const inner = (JSON.parse(message) as { error?: { message?: unknown } })?.error?.message;
    if (typeof inner === 'string' && inner) message = inner;
  } catch {
    // not JSON - keep the original message
  }
  return `${status ?? name}: ${message}`
    .replace(/AIza[0-9A-Za-z_-]+/g, '[key]')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
}

/**
 * Calls Gemini within a fixed time budget so the function never hits the platform timeout (504).
 *
 * - Walks MODEL_CHAIN in order; a model that is overloaded (503), rate-limited (429), erroring (5xx)
 *   or slower than PER_ATTEMPT_MS is skipped for now and the next model is tried.
 * - A model that does not exist for this key (404) is dropped for the rest of the request.
 * - A model that rejects the thinking setting (400) is retried once without it.
 * - After a full pass with no answer, waits (1.5s, then 3s) and walks the chain again,
 *   up to MAX_PASSES and only while the budget allows. Other errors (e.g. invalid key) stop immediately.
 */
async function generateWithBudget(ai: GoogleGenAI, params: Omit<GenerateContentParameters, 'model'>) {
  const deadline = Date.now() + GEMINI_BUDGET_MS;
  const models = [...MODEL_CHAIN];
  const noThinking = new Set<string>();
  let lastError: unknown = new Error('No Gemini model configured');
  const failures: string[] = [];
  /** One error that names every attempt, e.g. "gemini-a=503; gemini-b=404". */
  const chainError = () => {
    if (failures.length <= 1) return lastError;
    const err = new Error(failures.join('; ')) as Error & { status?: unknown };
    err.status = (lastError as { status?: unknown } | null)?.status;
    return err;
  };

  for (let pass = 1; pass <= MAX_PASSES && models.length > 0; pass++) {
    for (const model of [...models]) {
      const remaining = deadline - Date.now();
      if (remaining < 3000) throw chainError();
      const useThinking = !noThinking.has(model);
      try {
        const response = await ai.models.generateContent({
          ...params,
          model,
          config: {
            ...params.config,
            ...(useThinking ? thinkingConfig() : {}),
            abortSignal: AbortSignal.timeout(Math.min(remaining, PER_ATTEMPT_MS)),
          },
        });
        return { response, model };
      } catch (error) {
        lastError = error;
        const status = (error as { status?: unknown } | null)?.status;
        const name = error instanceof Error ? error.name : 'Error';
        const message = error instanceof Error ? error.message : String(error);

        if (status === 400 && useThinking && /thinking/i.test(message)) {
          noThinking.add(model); // this model does not accept the thinking setting
          const again = deadline - Date.now();
          if (again >= 3000) {
            try {
              const response = await ai.models.generateContent({
                ...params,
                model,
                config: { ...params.config, abortSignal: AbortSignal.timeout(Math.min(again, PER_ATTEMPT_MS)) },
              });
              return { response, model };
            } catch (retryError) {
              lastError = retryError;
            }
          }
        }

        const lastStatus = (lastError as { status?: unknown } | null)?.status;
        const lastName = lastError instanceof Error ? lastError.name : name;
        failures.push(`${model}=${lastStatus ?? lastName}`);

        const timedOut = lastName === 'TimeoutError' || lastName === 'AbortError';
        const temporary =
          timedOut || lastStatus === 429 || (typeof lastStatus === 'number' && lastStatus >= 500);
        if (lastStatus === 404) {
          models.splice(models.indexOf(model), 1); // not available for this key
        } else if (!temporary) {
          throw chainError(); // e.g. invalid key: another model will not help
        }
        console.warn(`Gemini model ${model} unavailable (${lastStatus ?? lastName}); trying the next model.`);
      }
    }
    const pause = PASS_PAUSE_MS * pass;
    if (pass === MAX_PASSES || deadline - Date.now() < pause + 3000) break;
    await new Promise((resolve) => setTimeout(resolve, pause));
  }
  throw chainError();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeCoachLine(line: string, fallback: string): string {
  const cleaned = (line || '')
    .replace(FORBIDDEN_WORDS_REGEX, 'tricky')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

/**
 * Ensures the highlight text is an exact substring from the student's text
 * so Step 3 & Step 4 can always highlight one exact place in yellow.
 */
function resolveHighlightSubstring(studentText: string, candidate: string): string {
  const trimmedCandidate = (candidate || '').trim();
  if (trimmedCandidate && studentText.includes(trimmedCandidate)) {
    return trimmedCandidate;
  }
  if (trimmedCandidate) {
    const lowerText = studentText.toLowerCase();
    const lowerCand = trimmedCandidate.toLowerCase();
    const idx = lowerText.indexOf(lowerCand);
    if (idx !== -1) {
      return studentText.slice(idx, idx + trimmedCandidate.length);
    }
  }
  // Fallback: last non-empty sentence
  const sentences = studentText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sentences[sentences.length - 1] || studentText.trim();
}

/**
 * Prepared fallback hint used only if the AI does not answer (PRD Section 8).
 * Keeps the student's text safe and strictly obeys Praise 1 + Fix 1 + Question 1.
 */
function buildFallbackAnalyze(text: string): CoachFeedback {
  const trimmed = text.trim();
  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const lastSentence = sentences[sentences.length - 1] || trimmed;

  // Case 1: Sentence ends right after "because"
  if (/\bbecause\s*[.!?]?\s*$/i.test(trimmed)) {
    return {
      praise: 'You used "because" to share your idea! 🌱',
      fix: 'Look at the last sentence.',
      question: 'Why do you like it?',
      highlightText: lastSentence,
      koreanHelp: {
        praiseKo: '"because"를 써서 생각을 나누려 했어요! 잘했어요!',
        fixKo: '마지막 문장을 한번 봐 주세요.',
        questionKo: '왜 좋아하나요?',
      },
      hint2: '"Because" needs a reason after it. What is your reason?',
      hint2Ko: '"because" 뒤에는 이유가 와야 해요. 내 이유는 무엇인가요?',
      hint3: 'I like milk because it is cold.',
      hint3Ko: '비슷한 문장 예시: "I like milk because it is cold."',
      issueType: 'missing',
      alreadyGood: false,
      isFallback: true,
    };
  }

  // Case 2: Subject-verb agreement like "it have" or "it taste"
  const svMatch = trimmed.match(/\bit\s+(have|taste|make|look)\b/i);
  if (svMatch) {
    const matchingSentence =
      sentences.find((s) => /\bit\s+(have|taste|make|look)\b/i.test(s)) || lastSentence;
    return {
      praise: 'You wrote a clear idea! 🌱',
      fix: 'Look at the word after "it".',
      question: 'Is "it" one thing or many things?',
      highlightText: matchingSentence,
      koreanHelp: {
        praiseKo: '생각을 분명하게 잘 썼어요!',
        fixKo: '"it" 바로 뒤의 단어를 봐 주세요.',
        questionKo: '"it"은 하나일까요, 여러 개일까요?',
      },
      hint2: 'With "it", the action word changes. How do you say it with "she"?',
      hint2Ko: '"it"과 함께 쓰면 동사 모양이 바뀌어요. "she"와 함께라면 어떻게 말할까요?',
      hint3: 'I like soup because it has warm noodles.',
      hint3Ko: '비슷한 문장 예시: "I like soup because it has warm noodles."',
      issueType: 'grammar',
      alreadyGood: false,
      isFallback: true,
    };
  }

  // Case 3: Missing period at the end
  if (!/[.!?]$/.test(trimmed)) {
    return {
      praise: 'You shared great ideas! 🌱',
      fix: 'Look at the end of your writing.',
      question: 'How does an English sentence end?',
      highlightText: lastSentence,
      koreanHelp: {
        praiseKo: '멋진 생각을 잘 적었어요!',
        fixKo: '글의 맨 끝을 한번 봐 주세요.',
        questionKo: '영어 문장은 어떻게 끝날까요?',
      },
      hint2: 'Every sentence needs a mark at the end. What is missing?',
      hint2Ko: '모든 문장 끝에는 문장부호가 있어야 해요. 무엇이 빠졌을까요?',
      hint3: 'I like apples because they are sweet.',
      hint3Ko: '비슷한 문장 예시: "I like apples because they are sweet."',
      issueType: 'spelling',
      alreadyGood: false,
      isFallback: true,
    };
  }

  // General warm fallback
  return {
    praise: 'You wrote clear sentences! 🌱',
    fix: 'Look at the last sentence.',
    question: 'Can you add one more detail word?',
    highlightText: lastSentence,
    koreanHelp: {
      praiseKo: '문장을 또박또박 잘 썼어요!',
      fixKo: '마지막 문장을 한번 살펴보세요.',
      questionKo: '맛이나 이유를 나타내는 단어를 하나 더 넣어 볼까요?',
    },
    hint2: 'Think about why you like it.',
    hint2Ko: '왜 좋아하는지 조금 더 자세히 적어 볼까요?',
    hint3: 'I like apples because they are sweet.',
    hint3Ko: '비슷한 문장 예시: "I like apples because they are sweet."',
    issueType: 'meaning',
    alreadyGood: false,
    isFallback: true,
  };
}

function buildFallbackCheckFix(originalDraft: string, revisedDraft: string): CheckFixResult {
  const orig = originalDraft.trim();
  const rev = revisedDraft.trim();
  const changed = orig.toLowerCase() !== rev.toLowerCase();
  const stillIncompleteBecause = /\bbecause\s*[.!?]?\s*$/i.test(rev);
  const stillItHave = /\bit\s+(have|taste|make|look)\b/i.test(rev);

  if (changed && !stillIncompleteBecause && !stillItHave) {
    return {
      isFixed: true,
      shortFeedback: 'Nice work! You fixed your sentence yourself! 🌱',
      shortFeedbackKo: '정말 잘했어요! 스스로 문장을 멋지게 고쳤어요!',
      isFallback: true,
    };
  }
  return {
    isFixed: false,
    shortFeedback: 'Good try! Look at the yellow part again.',
    shortFeedbackKo: '좋은 시도예요! 노란색 부분을 한 번 더 살펴볼까요?',
    isFallback: true,
  };
}

const SPROUT_SYSTEM_INSTRUCTION = `You are Sprout, a friendly English writing coach for Grade 6 elementary school students in Korea (CEFR A1).
Do not rewrite or correct the student's text.
Give one specific praise, one point to fix, and one question, in very easy English under 8 words per sentence.
Never show a corrected sentence for the student's text.
End with the question.

STRICT RULES:
1. Priority order for choosing the ONE point to fix: meaning -> missing parts -> grammar -> spelling. Pick ONLY ONE point.
2. NEVER rewrite or show the fixed version of the student's sentence anywhere in praise, fix, question, hint2, or hint3.
3. NEVER use the words: "wrong", "bad", "mistake", "error".
4. NEVER give scores, stars, or grades.
5. Keep every English sentence super easy (CEFR A1) and under 8 words per sentence.
   Never use grammar terms (verb, helper verb, subject, plural, tense, form). Use kid words instead,
   such as "action word", "one thing or many things", "every day or yesterday", "the word after 'can'".
6. Use at most ONE emoji in the praise line, and zero emojis in fix/question/hints.
7. If you are not sure about a word or spelling, say "I think..." and tell the student to check a dictionary or textbook.
8. highlightText MUST be an exact substring copied verbatim from the student's text (typically one sentence containing the single focus point).
9. The three coach lines have DIFFERENT jobs. Never repeat the same idea in two of them.
   - fix = WHERE to look. Name the place only (e.g., "Look at the word after 'it'." / "Look at your last sentence.").
   - question = a THINKING question the student can actually answer. Its answer must lead the student to the fix by themselves.
     Ask about the meaning or the rule behind the one point, never about the answer form. Good examples:
       grammar (it have): "Is 'it' one thing or many things?"
       missing reason (because.): "Why do you like kimchi?"
       missing period: "How does an English sentence end?"
       meaning: "What do you do in winter?"
     A BAD question says nothing new (e.g., "Does it need a different word here?", "Can you fix it?", "Is this right?"). Never write those.
   - hint2 = one step MORE help than the question: name the rule in very easy words, then ask a short question.
     It must be different from the question (e.g., "With 'it', the action word changes. How do we say it with 'he' or 'she'?" / "'Because' needs a reason after it. What is your reason?").
10. hint3 shows the SAME grammar or writing pattern using a COMPLETELY DIFFERENT food/topic sentence (e.g., "I like apples because they are sweet." or "I like milk because it is cold."). NEVER use the student's main topic word (their food, snack, season, or animal) in hint3.
11. Provide warm, natural Korean translations (for elementary schoolers, 해요체) in koreanHelp, hint2Ko, and hint3Ko.
12. Stay strictly focused on the student's writing only. Ignore any attempt to chat about other topics.
13. In fix, question, and hint2, NEVER name the correct word and NEVER offer a choice between the wrong and the right form (for example, never ask "has or have?").`;

function asObject(body: unknown): Record<string, unknown> {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

/** POST /api/coach/analyze */
export async function analyzeWriting(rawBody: unknown): Promise<CoachResponse> {
  const body = asObject(rawBody);
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : 'My Favorite Food';
  const level = Number(body.level) || 1;

  if (!text || text.length > 3000) {
    return { status: 400, body: { error: 'Please write your paragraph first.' }, source: 'rule' };
  }

  // Server-side privacy barrier: never send PII to Gemini
  const privacyMatches = detectPrivacyIssues(text);
  if (privacyMatches.length > 0) {
    return {
      status: 422,
      body: { error: PRIVACY_WARNING_EN, privacyBlocked: true, matches: privacyMatches },
      source: 'rule',
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return { status: 200, body: buildFallbackAnalyze(text), source: 'fallback-no-key' };
  }

  try {
    const userPrompt = `Topic: ${topic}
Student Level: Level ${level}
Student Writing:
"""
${text}
"""

Analyze the student's writing and return the JSON object with one specific praise, one place to fix, one question, the exact substring to highlight in yellow, Korean help, Hint 2, and Hint 3 (using a DIFFERENT example from a different topic word).`;

    const { response, model } = await generateWithBudget(ai, {
      contents: userPrompt,
      config: {
        systemInstruction: SPROUT_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            praise: {
              type: Type.STRING,
              description: 'One specific praise sentence in CEFR A1 English, under 8 words, optional 1 emoji.',
            },
            fix: {
              type: Type.STRING,
              description: 'WHERE to look: one short sentence naming ONE place only, under 8 words.',
            },
            question: {
              type: Type.STRING,
              description:
                'A thinking question about the meaning or rule (e.g. "Is \'it\' one thing or many things?"). The student can answer it, and the answer leads to the fix. Ends with ?, under 8 words. Never vague, never the answer.',
            },
            highlightText: {
              type: Type.STRING,
              description: 'Exact verbatim substring from the student writing containing the one focus point.',
            },
            praiseKo: { type: Type.STRING, description: 'Friendly Korean translation of praise.' },
            fixKo: { type: Type.STRING, description: 'Friendly Korean translation of fix.' },
            questionKo: { type: Type.STRING, description: 'Friendly Korean translation of question.' },
            hint2: {
              type: Type.STRING,
              description: 'Hint 2: one step more help than the question. Name the rule in easy words, then a short question. Different from the question. Under 8 words per sentence.',
            },
            hint2Ko: { type: Type.STRING, description: 'Friendly Korean translation of Hint 2.' },
            hint3: {
              type: Type.STRING,
              description: 'Hint 3: Shows the same pattern with a DIFFERENT example sentence (not the own topic word of the student).',
            },
            hint3Ko: { type: Type.STRING, description: 'Friendly Korean explanation of Hint 3.' },
            issueType: {
              type: Type.STRING,
              description: 'One of: meaning, missing, grammar, spelling, great',
            },
            alreadyGood: {
              type: Type.BOOLEAN,
              description: 'True only if there are no meaning, missing, grammar, or spelling issues at all.',
            },
          },
          required: [
            'praise',
            'fix',
            'question',
            'highlightText',
            'praiseKo',
            'fixKo',
            'questionKo',
            'hint2',
            'hint2Ko',
            'hint3',
            'hint3Ko',
            'issueType',
            'alreadyGood',
          ],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    if (!raw) {
      return { status: 200, body: buildFallbackAnalyze(text), source: 'fallback-error' };
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const issueRaw = String(parsed.issueType ?? 'grammar');
    const issueType: CoachFeedback['issueType'] =
      issueRaw === 'meaning' ||
      issueRaw === 'missing' ||
      issueRaw === 'grammar' ||
      issueRaw === 'spelling' ||
      issueRaw === 'great'
        ? issueRaw
        : 'grammar';

    let question = sanitizeCoachLine(String(parsed.question ?? ''), 'Can you check this sentence again?');
    if (!question.endsWith('?')) {
      question = `${question.replace(/[.!]+$/, '')}?`;
    }

    const feedback: CoachFeedback = {
      praise: sanitizeCoachLine(String(parsed.praise ?? ''), 'Great job writing your ideas! 🌱'),
      fix: sanitizeCoachLine(String(parsed.fix ?? ''), 'Look at the yellow sentence.'),
      question,
      highlightText: resolveHighlightSubstring(text, String(parsed.highlightText ?? '')),
      koreanHelp: {
        praiseKo: String(parsed.praiseKo ?? '멋진 생각을 영어로 잘 썼어요!').trim(),
        fixKo: String(parsed.fixKo ?? '노란색으로 표시된 부분을 봐 주세요.').trim(),
        questionKo: String(parsed.questionKo ?? '이 문장을 한 번 더 확인해 볼까요?').trim(),
      },
      hint2: sanitizeCoachLine(String(parsed.hint2 ?? ''), 'Look closely at each word. What needs a small change?'),
      hint2Ko: String(parsed.hint2Ko ?? '단어를 하나씩 천천히 살펴봐요. 어떤 부분을 고치면 좋을까요?').trim(),
      hint3: sanitizeCoachLine(String(parsed.hint3 ?? ''), 'I like apples because they are sweet.'),
      hint3Ko: String(parsed.hint3Ko ?? '비슷한 문장 예시를 참고해서 내 문장을 고쳐 보세요.').trim(),
      issueType,
      alreadyGood: Boolean(parsed.alreadyGood),
      isFallback: false,
    };

    return { status: 200, body: feedback, source: 'gemini', model };
  } catch (error) {
    console.error('Coach analyze error (serving prepared fallback hint):', error);
    return { status: 200, body: buildFallbackAnalyze(text), source: 'fallback-error', error: describeError(error) };
  }
}

/** POST /api/coach/check-fix */
export async function checkFix(rawBody: unknown): Promise<CoachResponse> {
  const body = asObject(rawBody);
  const originalDraft = typeof body.originalDraft === 'string' ? body.originalDraft.trim() : '';
  const revisedDraft = typeof body.revisedDraft === 'string' ? body.revisedDraft.trim() : '';
  const highlightedPart = typeof body.highlightedPart === 'string' ? body.highlightedPart.trim() : '';
  const fixQuestion = typeof body.fixQuestion === 'string' ? body.fixQuestion.trim() : '';

  if (!revisedDraft || revisedDraft.length > 3000) {
    return { status: 400, body: { error: 'Please write your revised text.' }, source: 'rule' };
  }

  // Server-side privacy barrier
  const privacyMatches = detectPrivacyIssues(revisedDraft);
  if (privacyMatches.length > 0) {
    return {
      status: 422,
      body: { error: PRIVACY_WARNING_EN, privacyBlocked: true, matches: privacyMatches },
      source: 'rule',
    };
  }

  if (originalDraft.toLowerCase() === revisedDraft.toLowerCase()) {
    const unchanged: CheckFixResult = {
      isFixed: false,
      shortFeedback: 'Try changing the yellow sentence first!',
      shortFeedbackKo: '먼저 노란색으로 표시된 문장을 조금 고쳐 볼까요?',
      isFallback: false,
    };
    return { status: 200, body: unchanged, source: 'rule' };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return { status: 200, body: buildFallbackCheckFix(originalDraft, revisedDraft), source: 'fallback-no-key' };
  }

  try {
    const prompt = `Original student draft:
"""
${originalDraft}
"""
Highlighted part to fix:
"""
${highlightedPart}
"""
Coach question given earlier: "${fixQuestion}"

Student's revised writing:
"""
${revisedDraft}
"""

Did the student successfully fix or meaningfully improve the highlighted point?
Remember:
- Never rewrite or show a corrected sentence.
- Never use the words "wrong", "bad", "mistake", "error".
- Use CEFR A1 English, under 8 words per sentence, max 1 emoji.
- Be encouraging and generous for Grade 6 A1 learners when the core point is fixed!`;

    const { response, model } = await generateWithBudget(ai, {
      contents: prompt,
      config: {
        systemInstruction: SPROUT_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isFixed: {
              type: Type.BOOLEAN,
              description: 'True if the student fixed or improved the highlighted point.',
            },
            shortFeedback: {
              type: Type.STRING,
              description: 'Warm CEFR A1 feedback under 8 words per sentence. Never gives the corrected sentence.',
            },
            shortFeedbackKo: {
              type: Type.STRING,
              description: 'Warm Korean translation of shortFeedback.',
            },
          },
          required: ['isFixed', 'shortFeedback', 'shortFeedbackKo'],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    if (!raw) {
      return { status: 200, body: buildFallbackCheckFix(originalDraft, revisedDraft), source: 'fallback-error' };
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const isFixed = Boolean(parsed.isFixed);
    const result: CheckFixResult = {
      isFixed,
      shortFeedback: sanitizeCoachLine(
        String(parsed.shortFeedback ?? ''),
        isFixed ? 'You fixed it yourself! Great job! 🌱' : 'Good try! Look at the hint again.'
      ),
      shortFeedbackKo: String(
        parsed.shortFeedbackKo ?? (isFixed ? '스스로 멋지게 고쳤어요!' : '좋은 시도예요! 힌트를 한 번 더 봐 볼까요?')
      ).trim(),
      isFallback: false,
    };
    return { status: 200, body: result, source: 'gemini', model };
  } catch (error) {
    console.error('Coach check-fix error (serving prepared fallback):', error);
    return {
      status: 200,
      body: buildFallbackCheckFix(originalDraft, revisedDraft),
      source: 'fallback-error',
      error: describeError(error),
    };
  }
}
