/**
 * Read-aloud helper using the browser's built-in SpeechSynthesis (no API key, no cost).
 * Only one text plays at a time; every ListenButton is told when playback starts or stops.
 */

type Listener = (playingId: string | null) => void;

const listeners = new Set<Listener>();
let playingId: string | null = null;

function notify(id: string | null) {
  playingId = id;
  listeners.forEach((fn) => fn(id));
}

export function canSpeak(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function onSpeechChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getPlayingId(): string | null {
  return playingId;
}

/** Removes emoji and extra spaces so the voice reads only the words. */
function cleanForSpeech(text: string): string {
  return text
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/️/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US' && /female|samantha|google us/i.test(v.name)) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null
  );
}

export function stopSpeaking(): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  notify(null);
}

/** Reads English text aloud. rate 0.85 = a little slower, good for A1 learners. */
export function speak(id: string, text: string, rate = 0.85): void {
  if (!canSpeak()) return;
  const words = cleanForSpeech(text);
  window.speechSynthesis.cancel();
  if (!words) {
    notify(null);
    return;
  }
  const utterance = new SpeechSynthesisUtterance(words);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  const voice = pickEnglishVoice();
  if (voice) utterance.voice = voice;
  utterance.onend = () => {
    if (playingId === id) notify(null);
  };
  utterance.onerror = () => {
    if (playingId === id) notify(null);
  };
  notify(id);
  window.speechSynthesis.speak(utterance);
}
