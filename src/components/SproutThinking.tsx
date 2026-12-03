import { useEffect, useState } from 'react';
import { CheckCircle2, Ear, Loader2 } from 'lucide-react';
import { ListenButton } from './ListenButton.tsx';

const STAGES = [
  { en: 'Reading your writing', ko: '글을 읽고 있어요', startsAtMs: 0 },
  { en: 'Finding one place to look at', ko: '살펴볼 곳 한 군데를 찾고 있어요', startsAtMs: 2500 },
  { en: 'Making one question for you', ko: '질문을 하나 만들고 있어요', startsAtMs: 6000 },
];

interface SproutThinkingProps {
  /** The student's writing, so they can listen to it while waiting. */
  text: string;
}

/**
 * Shown while Sprout (the AI) is answering. Instead of a lone spinner, it shows what Sprout is
 * doing step by step, and turns the wait into a short self-check: listen and look for the tricky part.
 */
export function SproutThinking({ text }: SproutThinkingProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setElapsed(Date.now() - started), 250);
    return () => window.clearInterval(timer);
  }, []);

  const activeIndex = STAGES.reduce((acc, stage, i) => (elapsed >= stage.startsAtMs ? i : acc), 0);
  const slow = elapsed > 12000;

  return (
    <div className="space-y-4" role="status" aria-live="polite">
      <ol className="space-y-2.5">
        {STAGES.map((stage, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <li
              key={stage.en}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-colors ${
                active
                  ? 'bg-[#F1F8EE] border-[#A5D6A7]'
                  : done
                    ? 'bg-white border-[#DCE7D9]'
                    : 'bg-white border-[#EEF3EC] opacity-60'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0" />
              ) : active ? (
                <Loader2 className="w-5 h-5 text-[#2E7D32] animate-spin shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full border-2 border-[#CBDAC7] shrink-0" />
              )}
              <span className="flex flex-col leading-tight">
                <span className="text-sm sm:text-base font-semibold text-[#1D2B1F]">{stage.en}…</span>
                <span className="text-xs text-[#5A6D5D]">{stage.ko}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl bg-[#FFFDF2] border border-[#F3E29A] p-4 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <Ear className="w-5 h-5 text-[#854D0E] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#5B4A1E]">While you wait: listen to your writing.</p>
            <p className="text-xs text-[#6B5A2A]">
              기다리는 동안 내 글을 들어 보세요. 어색한 곳을 먼저 찾을 수 있나요?
            </p>
          </div>
        </div>
        <ListenButton text={text} label="Listen to my writing" labelKo="내 글 듣기" size="sm" />
      </div>

      {slow && (
        <p className="text-xs text-[#5A6D5D] text-center">
          Sprout is thinking hard. Almost there! · 거의 다 됐어요!
        </p>
      )}
    </div>
  );
}
