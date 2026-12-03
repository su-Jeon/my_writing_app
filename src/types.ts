export type ScaffoldingLevel = 1 | 2 | 3;

export type AppScreen =
  | 'start'
  | 'step1'
  | 'step2'
  | 'step3'
  | 'step4'
  | 'step5'
  | 'records'
  | 'teacher';

export interface BrainstormData {
  food: string;
  taste: string;
  when: string;
  why: string;
}

export interface TopicCardPrompt {
  key: keyof BrainstormData;
  /** Short label for the "My Step 1 Words" strip, e.g. "Food", "Weather". */
  shortLabel: string;
  question: string;
  questionKo: string;
  placeholder: string;
  quickWords: string[];
  /** Picture for the card. When missing, the emoji is shown instead. */
  imageUrl?: string;
  imageAlt: string;
  emoji: string;
}

export interface WritingTopic {
  id: string;
  /** Shown on the topic picker and as the topic picture when no image exists. */
  emoji: string;
  title: string;
  subtitle: string;
  cards: TopicCardPrompt[];
  level1Frame: string;
  level2WordBank: {
    groupLabel: string;
    words: string[];
  }[];
  level3Checklist: {
    id: string;
    label: string;
    keywords: string[];
  }[];
  sampleParagraph: string;
}

/** Student's own checks before asking Sprout (Step 2 self-check). */
export interface SelfCheckState {
  periods: boolean;
  because: boolean;
  listened: boolean;
}

export interface PrivacyMatch {
  start: number;
  end: number;
  text: string;
  category: 'name' | 'school' | 'phone' | 'address' | 'email';
}

export interface CoachFeedback {
  praise: string;
  fix: string;
  question: string;
  highlightText: string;
  koreanHelp: {
    praiseKo: string;
    fixKo: string;
    questionKo: string;
  };
  hint2: string;
  hint2Ko: string;
  hint3: string;
  hint3Ko: string;
  issueType: 'meaning' | 'missing' | 'grammar' | 'spelling' | 'great';
  alreadyGood: boolean;
  isFallback?: boolean;
}

export interface CheckFixResult {
  isFixed: boolean;
  shortFeedback: string;
  shortFeedbackKo: string;
  isFallback?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  currentLevel: ScaffoldingLevel;
  completedCount: number;
}

export interface WritingRecord {
  id: string;
  userId: string;
  studentName: string;
  date: string;
  topic: string;
  level: ScaffoldingLevel;
  nextLevel: ScaffoldingLevel;
  hintsUsed: number;
  highestHintLevel: 1 | 2 | 3;
  fixedOnFirstTry: boolean;
  firstDraft: string;
  finalText: string;
  whatIChanged: string;
  aiHelpSummary: string;
  waterDrops: number;
  createdAtMs: number;
}

export interface StepRewardInfo {
  stepNumber: 1 | 2 | 3 | 4 | 5;
  stage: 'seed' | 'sprout' | 'leaf' | 'bud' | 'flower';
  stageEmoji: string;
  stageLabel: string;
  messageEn: string;
  messageKo: string;
  dropsCollected: number;
  isFinalFlower?: boolean;
}
