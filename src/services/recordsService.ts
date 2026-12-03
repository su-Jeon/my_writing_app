import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase.ts';
import type { ScaffoldingLevel, UserProfile, WritingRecord } from '../types.ts';

function clampString(value: string, maxLen: number, fallback = '-'): string {
  const cleaned = (value || '').trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function clampLevel(val: number): ScaffoldingLevel {
  if (val <= 1) return 1;
  if (val >= 3) return 3;
  return 2;
}

export async function loadOrCreateUserProfile(
  uid: string,
  displayName: string
): Promise<UserProfile> {
  const safeName = clampString(displayName, 100, 'Student');
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: typeof data.displayName === 'string' ? data.displayName : safeName,
        currentLevel: clampLevel(Number(data.currentLevel) || 1),
        completedCount: Math.max(0, Math.floor(Number(data.completedCount) || 0)),
      };
    }

    const initialProfile = {
      uid,
      displayName: safeName,
      currentLevel: 1,
      completedCount: 0,
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, initialProfile);
    return {
      uid,
      displayName: safeName,
      currentLevel: 1,
      completedCount: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserLevelProfile(params: {
  uid: string;
  displayName: string;
  nextLevel: ScaffoldingLevel;
  completedCount: number;
}): Promise<void> {
  const userPath = `users/${params.uid}`;
  const userRef = doc(db, 'users', params.uid);
  try {
    await setDoc(
      userRef,
      {
        uid: params.uid,
        displayName: clampString(params.displayName, 100, 'Student'),
        currentLevel: clampLevel(params.nextLevel),
        completedCount: Math.min(10000, Math.max(0, Math.floor(params.completedCount))),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveWritingRecord(params: {
  userId: string;
  studentName: string;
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
}): Promise<string> {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;

  const payload = {
    userId: params.userId,
    studentName: clampString(params.studentName, 100, 'Student'),
    date: dateStr,
    topic: clampString(params.topic, 120, 'My Favorite Food'),
    level: clampLevel(params.level),
    nextLevel: clampLevel(params.nextLevel),
    hintsUsed: Math.min(3, Math.max(0, Math.floor(params.hintsUsed))),
    highestHintLevel: clampLevel(params.highestHintLevel),
    fixedOnFirstTry: Boolean(params.fixedOnFirstTry),
    firstDraft: clampString(params.firstDraft, 3000, '-'),
    finalText: clampString(params.finalText, 3000, '-'),
    whatIChanged: clampString(params.whatIChanged, 1000, 'I revised my writing.'),
    aiHelpSummary: clampString(params.aiHelpSummary, 500, '1 hint (Hint 1)'),
    waterDrops: Math.min(5, Math.max(0, Math.floor(params.waterDrops))),
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'records'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'records');
  }
}

function mapRecordDoc(id: string, data: Record<string, unknown>): WritingRecord {
  const createdAt = data.createdAt;
  let createdAtMs = 0;
  if (createdAt instanceof Timestamp) {
    createdAtMs = createdAt.toMillis();
  } else if (createdAt && typeof createdAt === 'object' && 'seconds' in createdAt) {
    createdAtMs = Number((createdAt as { seconds: number }).seconds) * 1000;
  }

  return {
    id,
    userId: String(data.userId ?? ''),
    studentName: String(data.studentName ?? 'Student'),
    date: String(data.date ?? ''),
    topic: String(data.topic ?? 'My Favorite Food'),
    level: clampLevel(Number(data.level) || 1),
    nextLevel: clampLevel(Number(data.nextLevel) || 1),
    hintsUsed: Math.min(3, Math.max(0, Number(data.hintsUsed) || 0)),
    highestHintLevel: clampLevel(Number(data.highestHintLevel) || 1),
    fixedOnFirstTry: Boolean(data.fixedOnFirstTry),
    firstDraft: String(data.firstDraft ?? ''),
    finalText: String(data.finalText ?? ''),
    whatIChanged: String(data.whatIChanged ?? ''),
    aiHelpSummary: String(data.aiHelpSummary ?? ''),
    waterDrops:
      typeof data.waterDrops === 'number'
        ? Math.min(5, Math.max(0, Math.floor(data.waterDrops)))
        : 5,
    createdAtMs,
  };
}

export function subscribeStudentRecords(
  userId: string,
  onData: (records: WritingRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'records'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapRecordDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'records');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAllRecordsForTeacher(
  onData: (records: WritingRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'records'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapRecordDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'records');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
