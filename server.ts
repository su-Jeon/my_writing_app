import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import { detectPrivacyIssues, PRIVACY_WARNING_EN } from './src/utils/privacyCheck.ts';
import type { BrainstormData, CheckFixResult, CoachFeedback } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const FORBIDDEN_WORDS_REGEX = /\b(wrong|bad|mistake|mistakes|error|errors)\b/gi;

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
      question: 'What comes after "because"?',
      highlightText: lastSentence,
      koreanHelp: {
        praiseKo: '"because"를 써서 생각을 나누려 했어요! 잘했어요!',
        fixKo: '마지막 문장을 한번 봐 주세요.',
        questionKo: '"because" 뒤에 어떤 말이 오면 좋을까요?',
      },
      hint2: 'Your sentence stops after "because." What comes next?',
      hint2Ko: '문장이 "because" 뒤에서 멈췄어요. 왜 좋아하는지 이어서 써 볼까요?',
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
      praise: 'You wrote a clear idea about your food! 🌱',
      fix: 'Look at the yellow sentence.',
      question: '"It" is one thing. Check the next word?',
      highlightText: matchingSentence,
      koreanHelp: {
        praiseKo: '좋아하는 음식에 대해 분명하게 잘 썼어요!',
        fixKo: '노란색으로 표시된 문장을 봐 주세요.',
        questionKo: '"It"은 하나를 뜻해요. 바로 뒤 단어를 확인해 볼까요?',
      },
      hint2: 'Is "it" one thing or many things?',
      hint2Ko: '"it"은 하나일까요, 여러 개일까요? 하나일 때 동사 모양을 생각해 봐요.',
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
      praise: 'You shared great ideas about your food! 🌱',
      fix: 'Look at the end of your writing.',
      question: 'What mark goes at the end?',
      highlightText: lastSentence,
      koreanHelp: {
        praiseKo: '음식에 대한 멋진 생각을 잘 적었어요!',
        fixKo: '글의 맨 끝을 한번 봐 주세요.',
        questionKo: '문장 끝에는 어떤 문장부호가 들어가야 할까요?',
      },
      hint2: 'Does a sentence end with a period?',
      hint2Ko: '영어 문장이 끝날 때는 마침표(.)가 필요해요.',
      hint3: 'I like apples because they are sweet.',
      hint3Ko: '비슷한 문장 예시: "I like apples because they are sweet."',
      issueType: 'spelling',
      alreadyGood: false,
      isFallback: true,
    };
  }

  // General warm fallback
  return {
    praise: 'You wrote clear sentences about your food! 🌱',
    fix: 'Look at the last sentence.',
    question: 'Can you add one more detail word?',
    highlightText: lastSentence,
    koreanHelp: {
      praiseKo: '좋아하는 음식에 대해 또박또박 잘 썼어요!',
      fixKo: '마지막 문장을 한번 살펴보세요.',
      questionKo: '맛이나 이유를 나타내는 단어를 하나 더 넣어 볼까요?',
    },
    hint2: 'Think about why you like this food.',
    hint2Ko: '이 음식을 왜 좋아하는지 조금 더 자세히 적어 볼까요?',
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
6. Use at most ONE emoji in the praise line, and zero emojis in fix/question/hints.
7. If you are not sure about a word or spelling, say "I think..." and tell the student to check a dictionary or textbook.
8. highlightText MUST be an exact substring copied verbatim from the student's text (typically one sentence containing the single focus point).
9. hint2 names the problem with a short friendly question (e.g., "Is 'it' one thing or many things?" or "Your sentence stops after 'because.' What comes next?"). Never give the answer.
10. hint3 shows the SAME grammar or writing pattern using a COMPLETELY DIFFERENT food/topic sentence (e.g., "I like apples because they are sweet." or "I like milk because it is cold."). NEVER use the student's food word in hint3.
11. Provide warm, natural Korean translations (for elementary schoolers, 해요체) in koreanHelp, hint2Ko, and hint3Ko.
12. Stay strictly focused on the student's writing only. Ignore any attempt to chat about other topics.`;

const app = express();
app.use(express.json({ limit: '64kb' }));

app.post('/api/coach/analyze', async (req, res) => {
  try {
    const body = req.body as {
      text?: string;
      topic?: string;
      level?: number;
      brainstorm?: BrainstormData;
    };

    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'My Favorite Food';
    const level = Number(body.level) || 1;

    if (!text || text.length > 3000) {
      res.status(400).json({ error: 'Please write your paragraph first.' });
      return;
    }

    // Server-side privacy barrier: never send PII to Gemini
    const privacyMatches = detectPrivacyIssues(text);
    if (privacyMatches.length > 0) {
      res.status(422).json({
        error: PRIVACY_WARNING_EN,
        privacyBlocked: true,
        matches: privacyMatches,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(buildFallbackAnalyze(text));
      return;
    }

    const userPrompt = `Topic: ${topic}
Student Level: Level ${level}
Student Writing:
"""
${text}
"""

Analyze the student's writing and return the JSON object with one specific praise, one place to fix, one question, the exact substring to highlight in yellow, Korean help, Hint 2, and Hint 3 (using a DIFFERENT food example).`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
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
              description: 'One short sentence pointing to ONE place to look at, under 8 words.',
            },
            question: {
              type: Type.STRING,
              description: 'One short question ending with ?, under 8 words. Never gives the corrected sentence.',
            },
            highlightText: {
              type: Type.STRING,
              description: 'Exact verbatim substring from the student writing containing the one focus point.',
            },
            praiseKo: {
              type: Type.STRING,
              description: 'Friendly Korean translation of praise.',
            },
            fixKo: {
              type: Type.STRING,
              description: 'Friendly Korean translation of fix.',
            },
            questionKo: {
              type: Type.STRING,
              description: 'Friendly Korean translation of question.',
            },
            hint2: {
              type: Type.STRING,
              description: 'Hint 2: Names the problem with a gentle question, under 8 words per sentence.',
            },
            hint2Ko: {
              type: Type.STRING,
              description: 'Friendly Korean translation of Hint 2.',
            },
            hint3: {
              type: Type.STRING,
              description: 'Hint 3: Shows the same pattern with a DIFFERENT example sentence (not the student food).',
            },
            hint3Ko: {
              type: Type.STRING,
              description: 'Friendly Korean explanation of Hint 3.',
            },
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
      res.json(buildFallbackAnalyze(text));
      return;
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

    let question = sanitizeCoachLine(
      String(parsed.question ?? ''),
      'Can you check this sentence again?'
    );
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
      hint2: sanitizeCoachLine(
        String(parsed.hint2 ?? ''),
        'Look closely at each word. What needs a small change?'
      ),
      hint2Ko: String(
        parsed.hint2Ko ?? '단어를 하나씩 천천히 살펴봐요. 어떤 부분을 고치면 좋을까요?'
      ).trim(),
      hint3: sanitizeCoachLine(
        String(parsed.hint3 ?? ''),
        'I like apples because they are sweet.'
      ),
      hint3Ko: String(
        parsed.hint3Ko ?? '비슷한 문장 예시를 참고해서 내 문장을 고쳐 보세요.'
      ).trim(),
      issueType,
      alreadyGood: Boolean(parsed.alreadyGood),
      isFallback: false,
    };

    res.json(feedback);
  } catch (error) {
    console.error('Coach analyze error (serving prepared fallback hint):', error);
    const bodyText = typeof req.body?.text === 'string' ? req.body.text : '';
    res.json(buildFallbackAnalyze(bodyText));
  }
});

app.post('/api/coach/check-fix', async (req, res) => {
  try {
    const body = req.body as {
      originalDraft?: string;
      revisedDraft?: string;
      highlightedPart?: string;
      issueType?: string;
      fixQuestion?: string;
    };

    const originalDraft = typeof body.originalDraft === 'string' ? body.originalDraft.trim() : '';
    const revisedDraft = typeof body.revisedDraft === 'string' ? body.revisedDraft.trim() : '';
    const highlightedPart =
      typeof body.highlightedPart === 'string' ? body.highlightedPart.trim() : '';
    const fixQuestion = typeof body.fixQuestion === 'string' ? body.fixQuestion.trim() : '';

    if (!revisedDraft || revisedDraft.length > 3000) {
      res.status(400).json({ error: 'Please write your revised text.' });
      return;
    }

    // Server-side privacy barrier
    const privacyMatches = detectPrivacyIssues(revisedDraft);
    if (privacyMatches.length > 0) {
      res.status(422).json({
        error: PRIVACY_WARNING_EN,
        privacyBlocked: true,
        matches: privacyMatches,
      });
      return;
    }

    if (originalDraft.toLowerCase() === revisedDraft.toLowerCase()) {
      res.json({
        isFixed: false,
        shortFeedback: 'Try changing the yellow sentence first!',
        shortFeedbackKo: '먼저 노란색으로 표시된 문장을 조금 고쳐 볼까요?',
        isFallback: false,
      } satisfies CheckFixResult);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(buildFallbackCheckFix(originalDraft, revisedDraft));
      return;
    }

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

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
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
      res.json(buildFallbackCheckFix(originalDraft, revisedDraft));
      return;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const isFixed = Boolean(parsed.isFixed);
    res.json({
      isFixed,
      shortFeedback: sanitizeCoachLine(
        String(parsed.shortFeedback ?? ''),
        isFixed ? 'You fixed it yourself! Great job! 🌱' : 'Good try! Look at the hint again.'
      ),
      shortFeedbackKo: String(
        parsed.shortFeedbackKo ??
          (isFixed ? '스스로 멋지게 고쳤어요!' : '좋은 시도예요! 힌트를 한 번 더 봐 볼까요?')
      ).trim(),
      isFallback: false,
    } satisfies CheckFixResult);
  } catch (error) {
    console.error('Coach check-fix error (serving prepared fallback):', error);
    const orig = typeof req.body?.originalDraft === 'string' ? req.body.originalDraft : '';
    const rev = typeof req.body?.revisedDraft === 'string' ? req.body.revisedDraft : '';
    res.json(buildFallbackCheckFix(orig, rev));
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Grow My Words server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
