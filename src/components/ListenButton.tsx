import { useEffect, useId, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { canSpeak, getPlayingId, onSpeechChange, speak, stopSpeaking } from '../utils/speech.ts';

interface ListenButtonProps {
  text: string;
  label: string;
  /** Small Korean line under the label. */
  labelKo?: string;
  size?: 'sm' | 'md';
  /** Called when playback starts (e.g. to tick the "I listened" self-check). */
  onPlay?: () => void;
}

/** 🔊 Reads English text aloud with the browser voice. Hidden when the browser cannot speak. */
export function ListenButton({ text, label, labelKo, size = 'md', onPlay }: ListenButtonProps) {
  const id = useId();
  const [playing, setPlaying] = useState(() => getPlayingId() === id);
  const supported = canSpeak();

  useEffect(() => onSpeechChange((current) => setPlaying(current === id)), [id]);

  // Stop reading when this button leaves the screen.
  useEffect(
    () => () => {
      if (getPlayingId() === id) stopSpeaking();
    },
    [id]
  );

  if (!supported) return null;

  const disabled = text.trim().length === 0;
  const small = size === 'sm';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (playing) {
          stopSpeaking();
          return;
        }
        speak(id, text);
        onPlay?.();
      }}
      aria-pressed={playing}
      className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 ${
        small ? 'min-h-[36px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-sm'
      } ${
        disabled
          ? 'bg-[#EEF2ED] text-[#9AA89C] cursor-not-allowed'
          : playing
            ? 'bg-[#1F5E24] text-white cursor-pointer'
            : 'bg-[#EAF2FB] hover:bg-[#DCEAF8] text-[#1E4E79] cursor-pointer'
      }`}
    >
      {playing ? (
        <Square className={small ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      ) : (
        <Volume2 className={small ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      )}
      <span className="flex flex-col items-start leading-tight">
        <span>{playing ? 'Stop' : label}</span>
        {labelKo && !playing && <span className="text-[10px] font-medium opacity-80">{labelKo}</span>}
      </span>
    </button>
  );
}
