import type { BrainstormData, CheckFixResult, CoachFeedback, ScaffoldingLevel } from '../types.ts';
import { detectPrivacyIssues, PRIVACY_WARNING_EN } from '../utils/privacyCheck.ts';

export class PrivacyBlockedError extends Error {
  constructor(message = PRIVACY_WARNING_EN) {
    super(message);
    this.name = 'PrivacyBlockedError';
  }
}

export async function requestCoachFeedback(params: {
  text: string;
  topic: string;
  level: ScaffoldingLevel;
  brainstorm: BrainstormData;
}): Promise<CoachFeedback> {
  // Client-side privacy gate: text with personal info is NEVER sent to the AI
  if (detectPrivacyIssues(params.text).length > 0) {
    throw new PrivacyBlockedError(PRIVACY_WARNING_EN);
  }

  try {
    const response = await fetch('/api/coach/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (response.status === 422) {
      throw new PrivacyBlockedError(PRIVACY_WARNING_EN);
    }

    if (!response.ok) {
      throw new Error(`Coach request failed (${response.status})`);
    }

    return (await response.json()) as CoachFeedback;
  } catch (err) {
    if (err instanceof PrivacyBlockedError) {
      throw err;
    }
    // PRD Section 8: If the AI does not answer, show a prepared fallback hint and keep student text safe
    return buildClientFallbackFeedback(params.text);
  }
}

export async function checkStudentFix(params: {
  originalDraft: string;
  revisedDraft: string;
  highlightedPart: string;
  issueType: CoachFeedback['issueType'];
  fixQuestion: string;
}): Promise<CheckFixResult> {
  // Client-side privacy gate
  if (detectPrivacyIssues(params.revisedDraft).length > 0) {
    throw new PrivacyBlockedError(PRIVACY_WARNING_EN);
  }

  try {
    const response = await fetch('/api/coach/check-fix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (response.status === 422) {
      throw new PrivacyBlockedError(PRIVACY_WARNING_EN);
    }

    if (!response.ok) {
      throw new Error(`Check fix failed (${response.status})`);
    }

    return (await response.json()) as CheckFixResult;
  } catch (err) {
    if (err instanceof PrivacyBlockedError) {
      throw err;
    }
    const changed =
      params.originalDraft.trim().toLowerCase() !== params.revisedDraft.trim().toLowerCase();
    return {
      isFixed: changed,
      shortFeedback: changed
        ? 'You updated your sentence! Nice effort! 🌱'
        : 'Try changing the yellow sentence first.',
      shortFeedbackKo: changed
        ? '문장을 스스로 고쳐 보았어요! 잘했어요!'
        : '먼저 노란색 부분을 조금 고쳐 볼까요?',
      isFallback: true,
    };
  }
}

function buildClientFallbackFeedback(text: string): CoachFeedback {
  const trimmed = text.trim();
  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const lastSentence = sentences[sentences.length - 1] || trimmed;

  return {
    praise: 'You wrote great ideas about your food! 🌱',
    fix: 'Look at the last sentence.',
    question: 'Can you check the words and period?',
    highlightText: lastSentence,
    koreanHelp: {
      praiseKo: '좋아하는 음식에 대한 멋진 생각을 잘 적었어요!',
      fixKo: '마지막 문장을 한 번 살펴보세요.',
      questionKo: '단어와 마침표가 잘 쓰였는지 확인해 볼까요?',
    },
    hint2: 'Read your sentence aloud. Is anything missing?',
    hint2Ko: '문장을 소리 내어 읽어 보세요. 빠진 단어나 마침표가 있나요?',
    hint3: 'I like apples because they are sweet.',
    hint3Ko: '비슷한 문장 예시: "I like apples because they are sweet."',
    issueType: 'meaning',
    alreadyGood: false,
    isFallback: true,
  };
}
