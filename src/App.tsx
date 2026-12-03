import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase.ts';
import { isTeacherEmail } from './config/teacher.ts';
import { TOPICS } from './data/topics.ts';
import type {
  AppScreen,
  BrainstormData,
  CheckFixResult,
  CoachFeedback,
  ScaffoldingLevel,
  SelfCheckState,
  StepRewardInfo,
  WritingRecord,
} from './types.ts';
import { detectPrivacyIssues } from './utils/privacyCheck.ts';
import { checkStudentFix, PrivacyBlockedError, requestCoachFeedback } from './services/coachService.ts';
import {
  loadOrCreateUserProfile,
  saveWritingRecord,
  subscribeAllRecordsForTeacher,
  subscribeStudentRecords,
  updateUserLevelProfile,
} from './services/recordsService.ts';
import { TopBar } from './components/TopBar.tsx';
import { BottomNav } from './components/BottomNav.tsx';
import { StepRewardPopup } from './components/StepRewardPopup.tsx';
import { StartScreen } from './screens/StartScreen.tsx';
import { BrainstormScreen } from './screens/BrainstormScreen.tsx';
import { WriteScreen } from './screens/WriteScreen.tsx';
import { CheckScreen } from './screens/CheckScreen.tsx';
import { FixScreen } from './screens/FixScreen.tsx';
import { buildAiHelpSummary, GrowScreen } from './screens/GrowScreen.tsx';
import { RecordsScreen } from './screens/RecordsScreen.tsx';
import { TeacherViewScreen } from './screens/TeacherViewScreen.tsx';

const STORAGE_KEY = 'grow-my-words-session-v1';

interface SavedLocalSession {
  selectedTopicIndex: number;
  level: ScaffoldingLevel;
  brainstorm: BrainstormData;
  draftText: string;
  revisedText: string;
  whatIChanged: string;
  rewardedSteps?: number[];
}

const EMPTY_SELF_CHECK: SelfCheckState = { periods: false, because: false, listened: false };

const EMPTY_BRAINSTORM: BrainstormData = {
  food: '',
  taste: '',
  when: '',
  why: '',
};

function loadLocalSession(): SavedLocalSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedLocalSession>;
    return {
      selectedTopicIndex:
        typeof parsed.selectedTopicIndex === 'number' &&
        parsed.selectedTopicIndex >= 0 &&
        parsed.selectedTopicIndex < TOPICS.length
          ? parsed.selectedTopicIndex
          : 0,
      level:
        parsed.level === 1 || parsed.level === 2 || parsed.level === 3 ? parsed.level : 1,
      brainstorm: {
        food: String(parsed.brainstorm?.food ?? ''),
        taste: String(parsed.brainstorm?.taste ?? ''),
        when: String(parsed.brainstorm?.when ?? ''),
        why: String(parsed.brainstorm?.why ?? ''),
      },
      draftText: String(parsed.draftText ?? ''),
      revisedText: String(parsed.revisedText ?? ''),
      whatIChanged: String(parsed.whatIChanged ?? ''),
      rewardedSteps: Array.isArray(parsed.rewardedSteps)
        ? parsed.rewardedSteps.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5)
        : [],
    };
  } catch {
    return null;
  }
}

export default function App() {
  const initialLocal = useMemo(() => loadLocalSession(), []);

  // Auth & profile state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  // Navigation & topic state
  const [screen, setScreen] = useState<AppScreen>('start');
  const [selectedTopicIndex, setSelectedTopicIndex] = useState<number>(
    initialLocal?.selectedTopicIndex ?? 0
  );
  const [level, setLevel] = useState<ScaffoldingLevel>(initialLocal?.level ?? 1);

  // Writing flow state (kept safe across all screen transitions)
  const [brainstorm, setBrainstorm] = useState<BrainstormData>(
    initialLocal?.brainstorm ?? EMPTY_BRAINSTORM
  );
  const [draftText, setDraftText] = useState<string>(initialLocal?.draftText ?? '');
  const [revisedText, setRevisedText] = useState<string>(initialLocal?.revisedText ?? '');
  const [whatIChanged, setWhatIChanged] = useState<string>(initialLocal?.whatIChanged ?? '');
  // Step 2 self-check: the student checks their own writing before asking Sprout
  const [selfCheck, setSelfCheck] = useState<SelfCheckState>(EMPTY_SELF_CHECK);

  // AI Coach & Hint Ladder state
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [analyzedDraftSnapshot, setAnalyzedDraftSnapshot] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
  const [showKoreanHelp, setShowKoreanHelp] = useState(false);
  const [checkingFix, setCheckingFix] = useState(false);
  const [checkAttempts, setCheckAttempts] = useState(0);
  const [checkResult, setCheckResult] = useState<CheckFixResult | null>(null);
  const [fixedOnFirstTry, setFixedOnFirstTry] = useState(false);
  const [couldNotFixAfterHint3, setCouldNotFixAfterHint3] = useState(false);

  // Step 5 Save & Sample state
  const [showSample, setShowSample] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordSaved, setRecordSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Step reward pop-ups (P1-P5) & water drop stickers (sound OFF by default)
  const [rewardedSteps, setRewardedSteps] = useState<number[]>(
    initialLocal?.rewardedSteps ?? []
  );
  const [activeReward, setActiveReward] = useState<StepRewardInfo | null>(null);
  const pendingNextScreenRef = useRef<AppScreen | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Records & Teacher View state
  const [studentRecords, setStudentRecords] = useState<WritingRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [allRecords, setAllRecords] = useState<WritingRecord[]>([]);
  const [teacherLoading, setTeacherLoading] = useState(false);

  const topic = TOPICS[selectedTopicIndex] ?? TOPICS[0];
  const isTeacher = Boolean(user && user.emailVerified && isTeacherEmail(user.email));

  // Persist student text & earned step rewards locally whenever they change so writing is NEVER lost
  useEffect(() => {
    try {
      const payload: SavedLocalSession = {
        selectedTopicIndex,
        level,
        brainstorm,
        draftText,
        revisedText,
        whatIChanged,
        rewardedSteps,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedTopicIndex, level, brainstorm, draftText, revisedText, whatIChanged, rewardedSteps]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        try {
          const profile = await loadOrCreateUserProfile(
            nextUser.uid,
            nextUser.displayName || 'Student'
          );
          setLevel(profile.currentLevel);
          setCompletedCount(profile.completedCount);
        } catch (err) {
          console.error('Could not load user profile:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to logged-in student's own records
  useEffect(() => {
    if (!authReady || !user) {
      setStudentRecords([]);
      return;
    }
    setRecordsLoading(true);
    const unsub = subscribeStudentRecords(
      user.uid,
      (list) => {
        setStudentRecords(list);
        setRecordsLoading(false);
      },
      () => {
        setRecordsLoading(false);
      }
    );
    return () => unsub();
  }, [authReady, user]);

  // Subscribe to ALL records ONLY when logged in as verified Teacher AND on Teacher View
  useEffect(() => {
    if (!authReady || !isTeacher || screen !== 'teacher') {
      return;
    }
    setTeacherLoading(true);
    const unsub = subscribeAllRecordsForTeacher(
      (list) => {
        setAllRecords(list);
        setTeacherLoading(false);
      },
      () => {
        setTeacherLoading(false);
      }
    );
    return () => unsub();
  }, [authReady, isTeacher, screen]);

  // Redirect away from teacher screen if user signs out or isn't teacher
  useEffect(() => {
    if (screen === 'teacher' && !isTeacher) {
      setScreen('start');
    }
  }, [screen, isTeacher]);

  const draftPrivacyMatches = useMemo(() => detectPrivacyIssues(draftText), [draftText]);
  const revisedPrivacyMatches = useMemo(() => detectPrivacyIssues(revisedText), [revisedText]);

  // Calculate next topic's automatic level per PRD Section 5 Item 2:
  // - Level up when: fixed highlighted point on the first rewrite using only Hint 1
  // - Level down when: still cannot fix after Hint 3 (Level 1 is lowest)
  const nextLevel: ScaffoldingLevel = useMemo(() => {
    if (fixedOnFirstTry) {
      return level < 3 ? ((level + 1) as ScaffoldingLevel) : 3;
    }
    if (couldNotFixAfterHint3) {
      return level > 1 ? ((level - 1) as ScaffoldingLevel) : 1;
    }
    return level;
  }, [level, fixedOnFirstTry, couldNotFixAfterHint3]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was canceled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Could not sign in right now. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      if (screen === 'teacher') {
        setScreen('start');
      }
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const runCoachAnalysis = async (textToAnalyze: string) => {
    if (detectPrivacyIssues(textToAnalyze).length > 0) {
      return;
    }
    setAnalyzing(true);
    setFeedback(null);
    setHintLevel(1);
    setCheckAttempts(0);
    setCheckResult(null);
    setFixedOnFirstTry(false);
    setCouldNotFixAfterHint3(false);
    try {
      const res = await requestCoachFeedback({
        text: textToAnalyze,
        topic: topic.title,
        level,
        brainstorm,
      });
      setFeedback(res);
      setAnalyzedDraftSnapshot(textToAnalyze);
    } catch (err) {
      if (!(err instanceof PrivacyBlockedError)) {
        console.error(err);
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCheckMyFix = async (): Promise<CheckFixResult | null> => {
    if (!revisedText.trim() || revisedPrivacyMatches.length > 0) return null;
    setCheckingFix(true);
    const attemptNumber = checkAttempts + 1;
    setCheckAttempts(attemptNumber);

    try {
      const res = await checkStudentFix({
        originalDraft: draftText,
        revisedDraft: revisedText,
        highlightedPart: feedback?.highlightText ?? '',
        issueType: feedback?.issueType ?? 'grammar',
        fixQuestion: feedback?.question ?? '',
      });
      setCheckResult(res);

      if (res.isFixed) {
        if (attemptNumber === 1 && hintLevel === 1) {
          setFixedOnFirstTry(true);
        }
        setCouldNotFixAfterHint3(false);
      } else if (hintLevel >= 3) {
        // PRD Student B: still stuck after Hint 3 -> Korean help opens automatically & level down / stay at L1
        setShowKoreanHelp(true);
        setCouldNotFixAfterHint3(true);
      }
      return res;
    } catch (err) {
      if (!(err instanceof PrivacyBlockedError)) {
        console.error(err);
      }
      return null;
    } finally {
      setCheckingFix(false);
    }
  };

  const handleCloseReward = useCallback(() => {
    const targetScreen = pendingNextScreenRef.current;
    pendingNextScreenRef.current = null;
    setActiveReward(null);
    if (targetScreen) {
      setScreen(targetScreen);
    }
  }, []);

  const triggerStepReward = (
    stepNumber: 1 | 2 | 3 | 4 | 5,
    nextScreen?: AppScreen,
    step4Fixed = true
  ) => {
    // Going Back and pressing Next again must NOT show the same pop-up twice or add extra drops
    if (rewardedSteps.includes(stepNumber)) {
      if (nextScreen) setScreen(nextScreen);
      return;
    }

    const updatedSteps = Array.from(new Set([...rewardedSteps, stepNumber]));
    setRewardedSteps(updatedSteps);
    const dropsCollected = stepNumber === 5 ? 5 : Math.min(5, updatedSteps.length);

    let info: StepRewardInfo;
    if (stepNumber === 1) {
      info = {
        stepNumber: 1,
        stage: 'seed',
        stageEmoji: '🌰',
        stageLabel: 'Seed',
        messageEn: 'You planted a seed!',
        messageKo: '씨앗을 심었어요!',
        dropsCollected,
      };
    } else if (stepNumber === 2) {
      info = {
        stepNumber: 2,
        stage: 'sprout',
        stageEmoji: '🌱',
        stageLabel: 'Sprout',
        messageEn: 'Your words are growing!',
        messageKo: '글이 자라고 있어요!',
        dropsCollected,
      };
    } else if (stepNumber === 3) {
      info = {
        stepNumber: 3,
        stage: 'leaf',
        stageEmoji: '🌿',
        stageLabel: 'Leaf',
        messageEn: "You read Sprout's tip. Great!",
        messageKo: '코치의 힌트를 읽었어요!',
        dropsCollected,
      };
    } else if (stepNumber === 4) {
      info = {
        stepNumber: 4,
        stage: 'bud',
        stageEmoji: '🌷',
        stageLabel: 'Bud',
        messageEn: step4Fixed ? 'You fixed it by yourself!' : 'You tried so hard!',
        messageKo: step4Fixed ? '스스로 고쳤어요!' : '정말 열심히 했어요!',
        dropsCollected,
      };
    } else {
      info = {
        stepNumber: 5,
        stage: 'flower',
        stageEmoji: '🌸',
        stageLabel: 'Flower',
        messageEn: 'Your flower bloomed! You got 5 drops!',
        messageKo: '꽃이 피었어요! 물방울 5개를 모았어요!',
        dropsCollected: 5,
        isFinalFlower: true,
      };
    }

    pendingNextScreenRef.current = nextScreen ?? null;
    setActiveReward(info);
  };

  const handleSaveRecord = async () => {
    if (!user || whatIChanged.trim().length === 0 || savingRecord || recordSaved) return;
    setSavingRecord(true);
    setSaveError(null);
    try {
      const aiSummary = buildAiHelpSummary(hintLevel, hintLevel);
      await saveWritingRecord({
        userId: user.uid,
        studentName: user.displayName || 'Student',
        topic: topic.title,
        level,
        nextLevel,
        hintsUsed: hintLevel,
        highestHintLevel: hintLevel,
        fixedOnFirstTry,
        firstDraft: draftText,
        finalText: revisedText || draftText,
        whatIChanged: whatIChanged.trim(),
        aiHelpSummary: aiSummary,
        waterDrops: 5,
      });

      const nextCount = completedCount + 1;
      await updateUserLevelProfile({
        uid: user.uid,
        displayName: user.displayName || 'Student',
        nextLevel,
        completedCount: nextCount,
      });

      setCompletedCount(nextCount);
      setLevel(nextLevel);
      setRecordSaved(true);
      triggerStepReward(5);
    } catch (err) {
      console.error('Save record error:', err);
      setSaveError('Could not save right now. Please check your connection and try again.');
    } finally {
      setSavingRecord(false);
    }
  };

  const handleStartNextTopic = () => {
    const nextIdx = (selectedTopicIndex + 1) % TOPICS.length;
    setSelectedTopicIndex(nextIdx);
    setLevel(nextLevel);
    setBrainstorm(EMPTY_BRAINSTORM);
    setDraftText('');
    setRevisedText('');
    setWhatIChanged('');
    setSelfCheck(EMPTY_SELF_CHECK);
    setFeedback(null);
    setAnalyzedDraftSnapshot('');
    setHintLevel(1);
    setShowKoreanHelp(false);
    setCheckAttempts(0);
    setCheckResult(null);
    setFixedOnFirstTry(false);
    setCouldNotFixAfterHint3(false);
    setShowSample(false);
    setRecordSaved(false);
    setSaveError(null);
    setRewardedSteps([]);
    setActiveReward(null);
    setScreen('step1');
  };

  const handleSelectTopic = (idx: number) => {
    if (idx === selectedTopicIndex) return;
    setSelectedTopicIndex(idx);
    setSelfCheck(EMPTY_SELF_CHECK);
    setFeedback(null);
    setAnalyzedDraftSnapshot('');
    setCheckResult(null);
    setRecordSaved(false);
    setRewardedSteps([]);
  };

  // Bottom navigation handlers for Steps 1–5
  const handleBack = () => {
    if (screen === 'step1') setScreen('start');
    else if (screen === 'step2') setScreen('step1');
    else if (screen === 'step3') setScreen('step2');
    else if (screen === 'step4') setScreen('step3');
    else if (screen === 'step5') setScreen('step4');
  };

  const handleNext = async () => {
    if (screen === 'step1') {
      triggerStepReward(1, 'step2');
      return;
    }

    if (screen === 'step2') {
      if (draftPrivacyMatches.length > 0) return;
      if (!feedback || analyzedDraftSnapshot !== draftText) {
        void runCoachAnalysis(draftText);
      }
      triggerStepReward(2, 'step3');
      return;
    }

    if (screen === 'step3') {
      if (!revisedText.trim() || analyzedDraftSnapshot !== draftText) {
        setRevisedText(draftText);
      }
      triggerStepReward(3, 'step4');
      return;
    }

    if (screen === 'step4') {
      if (revisedPrivacyMatches.length > 0) return;
      let latestCheck = checkResult;
      // If student edited their text and hasn't checked yet, run a quick verification for Level Up/Down & Step 4 pop-up message
      if (!latestCheck && revisedText.trim() !== draftText.trim()) {
        latestCheck = await handleCheckMyFix();
      } else if (latestCheck && !latestCheck.isFixed && hintLevel >= 3) {
        setCouldNotFixAfterHint3(true);
      } else if (!latestCheck && hintLevel >= 3 && revisedText.trim() === draftText.trim()) {
        setCouldNotFixAfterHint3(true);
      }
      const wasFixed = Boolean(latestCheck?.isFixed || feedback?.alreadyGood);
      triggerStepReward(4, 'step5', wasFixed);
      return;
    }

    if (screen === 'step5') {
      if (recordSaved) {
        handleStartNextTopic();
      } else if (!user) {
        await handleGoogleLogin();
      } else {
        await handleSaveRecord();
      }
    }
  };

  // Required box validation for enabling/disabling the green Next button
  const allBrainstormFilled =
    brainstorm.food.trim().length > 0 &&
    brainstorm.taste.trim().length > 0 &&
    brainstorm.when.trim().length > 0 &&
    brainstorm.why.trim().length > 0;

  const allSelfChecked = selfCheck.periods && selfCheck.because && selfCheck.listened;

  const isNextDisabled = (() => {
    if (screen === 'step1') return !allBrainstormFilled;
    if (screen === 'step2')
      return draftText.trim().length < 10 || draftPrivacyMatches.length > 0 || !allSelfChecked;
    if (screen === 'step3') return analyzing || !feedback || draftPrivacyMatches.length > 0;
    if (screen === 'step4') {
      const hasEdited = revisedText.trim().length > 0 && revisedText.trim() !== draftText.trim();
      return (
        checkingFix ||
        revisedPrivacyMatches.length > 0 ||
        (!hasEdited && hintLevel < 3 && !feedback?.alreadyGood)
      );
    }
    if (screen === 'step5') {
      if (recordSaved) return false;
      if (!user) return false;
      return savingRecord || whatIChanged.trim().length === 0;
    }
    return false;
  })();

  const bottomHelperText = (() => {
    if (screen === 'step1') {
      return allBrainstormFilled
        ? 'All 4 cards are ready! Press Next to write.'
        : 'Fill in all 4 picture cards to unlock Next.';
    }
    if (screen === 'step2') {
      if (draftPrivacyMatches.length > 0) {
        return 'Remove the orange personal words first.';
      }
      if (draftText.trim().length >= 10 && !allSelfChecked) {
        return 'Check it yourself first: tick the 3 boxes to unlock Next.';
      }
      return 'Write 4–5 short sentences, then press Next to check with Sprout.';
    }
    if (screen === 'step3') {
      return 'Read Sprout’s question, then press Next to fix your writing.';
    }
    if (screen === 'step4') {
      if (revisedPrivacyMatches.length > 0) {
        return 'Remove the orange personal words first.';
      }
      return 'Change the yellow part in your writing, then press Next.';
    }
    if (screen === 'step5') {
      if (recordSaved) return 'Saved! Ready for the next topic?';
      if (!user) return 'Log in with Google to save your record.';
      return whatIChanged.trim().length === 0
        ? 'Write what you changed to unlock Save.'
        : 'Press Save to keep your writing growth!';
    }
    return '';
  })();

  const hasInProgressDraft =
    draftText.trim().length > 0 || Object.values(brainstorm).some((v) => v.trim().length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF4] text-[#1D2B1F]">
      <TopBar
        currentScreen={screen}
        level={level}
        isTeacher={isTeacher}
        isSignedIn={Boolean(user)}
        onGoHome={() => setScreen('start')}
        onOpenTeacherView={() => {
          if (isTeacher) setScreen('teacher');
        }}
        onOpenRecords={() => setScreen('records')}
      />

      <div className="flex-1">
        {screen === 'start' && (
          <StartScreen
            user={user}
            authLoading={authLoading}
            authError={authError}
            level={level}
            topics={TOPICS}
            selectedTopicIndex={selectedTopicIndex}
            hasInProgressDraft={hasInProgressDraft}
            onSelectTopic={handleSelectTopic}
            onGoogleLogin={handleGoogleLogin}
            onSignOut={handleSignOut}
            onStartWriting={() => setScreen('step1')}
            onOpenRecords={() => setScreen('records')}
          />
        )}

        {screen === 'step1' && (
          <BrainstormScreen
            topic={topic}
            brainstorm={brainstorm}
            onChange={(key, value) =>
              setBrainstorm((prev) => ({
                ...prev,
                [key]: value,
              }))
            }
          />
        )}

        {screen === 'step2' && (
          <WriteScreen
            topic={topic}
            level={level}
            brainstorm={brainstorm}
            draftText={draftText}
            privacyMatches={draftPrivacyMatches}
            selfCheck={selfCheck}
            onChangeSelfCheck={(key, value) => setSelfCheck((prev) => ({ ...prev, [key]: value }))}
            onChangeDraft={(text) => {
              setDraftText(text);
              setRecordSaved(false);
            }}
          />
        )}

        {screen === 'step3' && (
          <CheckScreen
            topic={topic}
            draftText={draftText}
            feedback={feedback}
            loading={analyzing}
            showKoreanHelp={showKoreanHelp}
            privacyMatches={draftPrivacyMatches}
            onToggleKoreanHelp={() => setShowKoreanHelp((prev) => !prev)}
            onRetryAnalyze={() => {
              void runCoachAnalysis(draftText);
            }}
          />
        )}

        {screen === 'step4' && (
          <FixScreen
            topic={topic}
            originalDraft={draftText}
            revisedText={revisedText}
            feedback={feedback}
            hintLevel={hintLevel}
            showKoreanHelp={showKoreanHelp}
            checkingFix={checkingFix}
            checkResult={checkResult}
            privacyMatches={revisedPrivacyMatches}
            onChangeRevised={(text) => {
              setRevisedText(text);
              setCheckResult(null);
              setRecordSaved(false);
            }}
            onMoreHint={() => {
              setHintLevel((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
            }}
            onToggleKoreanHelp={() => setShowKoreanHelp((prev) => !prev)}
            onCheckMyFix={() => {
              void handleCheckMyFix();
            }}
          />
        )}

        {screen === 'step5' && (
          <GrowScreen
            user={user}
            topic={topic}
            currentLevel={level}
            nextLevel={nextLevel}
            firstDraft={draftText}
            finalText={revisedText || draftText}
            hintsUsed={hintLevel}
            highestHintLevel={hintLevel}
            fixedOnFirstTry={fixedOnFirstTry}
            whatIChanged={whatIChanged}
            showSample={showSample}
            saving={savingRecord}
            saved={recordSaved}
            saveError={saveError}
            onChangeWhatIChanged={setWhatIChanged}
            onToggleSample={() => setShowSample((prev) => !prev)}
            onSaveRecord={() => {
              void handleSaveRecord();
            }}
            onGoogleLogin={() => {
              void handleGoogleLogin();
            }}
            onStartNextTopic={handleStartNextTopic}
            onOpenRecords={() => setScreen('records')}
          />
        )}

        {screen === 'records' && (
          <RecordsScreen
            user={user}
            records={studentRecords}
            loading={recordsLoading}
            onGoogleLogin={() => {
              void handleGoogleLogin();
            }}
            onGoHome={() => setScreen('start')}
          />
        )}

        {screen === 'teacher' && isTeacher && (
          <TeacherViewScreen
            records={allRecords}
            loading={teacherLoading}
            onGoHome={() => setScreen('start')}
          />
        )}
      </div>

      {(screen === 'step1' ||
        screen === 'step2' ||
        screen === 'step3' ||
        screen === 'step4' ||
        screen === 'step5') && (
        <BottomNav
          onBack={handleBack}
          onNext={() => {
            void handleNext();
          }}
          nextDisabled={isNextDisabled}
          nextLoading={analyzing || checkingFix || savingRecord}
          nextLabel={
            screen === 'step5'
              ? recordSaved
                ? 'Next Topic'
                : user
                  ? 'Save'
                  : 'Log in & Save'
              : 'Next'
          }
          isSaveButton={screen === 'step5' && !recordSaved}
          helperText={bottomHelperText}
        />
      )}
      <StepRewardPopup
        reward={activeReward}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onClose={handleCloseReward}
      />
    </div>
  );
}
