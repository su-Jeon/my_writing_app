import { useRef } from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';
import type { BrainstormData, PrivacyMatch, ScaffoldingLevel, WritingTopic } from '../types.ts';
import { countSentences } from '../utils/textDiff.ts';
import { PrivacyAlertBox } from '../components/PrivacyAlertBox.tsx';

interface WriteScreenProps {
  topic: WritingTopic;
  level: ScaffoldingLevel;
  brainstorm: BrainstormData;
  draftText: string;
  privacyMatches: PrivacyMatch[];
  onChangeDraft: (text: string) => void;
}

export function WriteScreen({
  topic,
  level,
  brainstorm,
  draftText,
  privacyMatches,
  onChangeDraft,
}: WriteScreenProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const sentenceCount = countSentences(draftText);

  const insertText = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      const sep = draftText.length > 0 && !draftText.endsWith(' ') ? ' ' : '';
      onChangeDraft(`${draftText}${sep}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? draftText.length;
    const end = el.selectionEnd ?? draftText.length;
    const before = draftText.slice(0, start);
    const after = draftText.slice(end);
    const needLeadingSpace = before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n');
    const needTrailingSpace = after.length > 0 && !after.startsWith(' ') && !after.startsWith('.');
    const inserted = `${needLeadingSpace ? ' ' : ''}${snippet}${needTrailingSpace ? ' ' : ''}`;
    const updated = `${before}${inserted}${after}`;
    onChangeDraft(updated);
    window.requestAnimationFrame(() => {
      el.focus();
      const nextPos = start + inserted.length;
      el.setSelectionRange(nextPos, nextPos);
    });
  };

  const applyLevel1Frame = () => {
    const food = brainstorm.food.trim() || '___';
    const taste = brainstorm.taste.trim() || '___';
    const when = brainstorm.when.trim() || '___';
    const why = brainstorm.why.trim() || '___';
    const subjectNoun = topic.id === 'favorite-snack' ? 'snack' : 'food';
    const filled = `My favorite ${subjectNoun} is ${food}. It tastes ${taste}. I eat it ${when}. I like it because ${why}.`;
    onChangeDraft(filled);
    textareaRef.current?.focus();
  };

  const lowerDraft = draftText.toLowerCase();

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-3.5">
      {/* Compact Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="text-xs sm:text-sm font-semibold text-[#2E7D32]">
            Step 2 · Write · {topic.title}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1D2B1F]">
            Write 4–5 short sentences
          </h1>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-white border border-[#DCE7D9] text-xs sm:text-sm font-bold text-[#1F5E24] tabular-nums shrink-0">
          {sentenceCount} / 4 sentences
        </div>
      </div>

      {/* Top Panel: Compact Level-Adaptive Writing Support (Above My Writing) */}
      <section
        aria-label="Writing Support"
        className="bg-white border border-[#DCE7D9] rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-xs font-bold text-[#2E7D32]">
              Level {level} Writing Support
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#1D2B1F]">
              {level === 1 && 'Sentence Frame'}
              {level === 2 && 'Word Bank (Tap a word to add)'}
              {level === 3 && 'Free Writing Checklist'}
            </h2>
          </div>

          {level === 1 && (
            <button
              type="button"
              onClick={applyLevel1Frame}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EAF4E6] hover:bg-[#DCF0D5] text-[#1F5E24] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Use frame with my Step 1 words</span>
            </button>
          )}
        </div>

        {/* Level 1: Sentence Frame */}
        {level === 1 && (
          <div className="rounded-xl bg-[#F4F9F2] border border-[#D8E7D4] px-4 py-2.5 text-sm sm:text-base leading-relaxed text-[#1D2B1F] font-medium">
            {topic.level1Frame}
          </div>
        )}

        {/* Level 2: Compact Horizontal Word Bank */}
        {level === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {topic.level2WordBank.map((group) => (
              <div
                key={group.groupLabel}
                className="rounded-xl bg-[#F8FBF6] border border-[#E5EEE2] p-2.5 space-y-1.5"
              >
                <p className="text-[11px] font-bold text-[#5A6D5D]">{group.groupLabel}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.words.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => insertText(word)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-[#E1F0DC] border border-[#CFE2CB] text-xs sm:text-sm font-semibold text-[#1F5E24] transition-colors cursor-pointer"
                    >
                      + {word}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Level 3: Compact Inline Checklist */}
        {level === 3 && (
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {topic.level3Checklist.map((item) => {
              const checked = item.keywords.some((kw) => lowerDraft.includes(kw));
              return (
                <li
                  key={item.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${
                    checked
                      ? 'bg-[#EDF7EA] border-[#A5D6A7] text-[#1F5E24]'
                      : 'bg-[#FAFDF9] border-[#E2EBE0] text-[#596D5C]'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#9DB0A0] shrink-0" />
                  )}
                  <span className="truncate">{item.label}</span>
                </li>
              );
            })}
          </ul>
        )}

        {/* Compact 1-row Step 1 Words Reference Strip */}
        <div className="pt-2.5 border-t border-[#E8EFE6] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-bold text-[#5A6D5D] shrink-0">My Step 1 Words:</span>
          <span className="text-[#4D6050]">
            Food: <strong className="text-[#1D2B1F]">{brainstorm.food || '—'}</strong>
          </span>
          <span className="text-[#CBDAC7]" aria-hidden="true">·</span>
          <span className="text-[#4D6050]">
            Taste: <strong className="text-[#1D2B1F]">{brainstorm.taste || '—'}</strong>
          </span>
          <span className="text-[#CBDAC7]" aria-hidden="true">·</span>
          <span className="text-[#4D6050]">
            When: <strong className="text-[#1D2B1F]">{brainstorm.when || '—'}</strong>
          </span>
          <span className="text-[#CBDAC7]" aria-hidden="true">·</span>
          <span className="text-[#4D6050]">
            Why: <strong className="text-[#1D2B1F]">{brainstorm.why || '—'}</strong>
          </span>
        </div>
      </section>

      {/* Bottom Panel: My Writing Box */}
      <section className="bg-white border border-[#DCE7D9] rounded-2xl p-4 sm:p-5 space-y-2.5">
        <label
          htmlFor="writing-draft-box"
          className="flex items-center justify-between text-sm font-bold text-[#1D2B1F]"
        >
          <span>My Writing</span>
          <span className="text-xs font-normal text-[#637666]">
            Saved automatically as you type
          </span>
        </label>
        <textarea
          ref={textareaRef}
          id="writing-draft-box"
          value={draftText}
          onChange={(e) => onChangeDraft(e.target.value)}
          rows={5}
          maxLength={2500}
          placeholder="Write your paragraph here. Use short sentences with 'and' or 'because'."
          className="w-full rounded-xl bg-[#FAFDF9] border border-[#CBDAC7] focus:border-[#2E7D32] focus:bg-white focus:outline-none px-4 py-3 text-base sm:text-lg leading-relaxed text-[#1D2B1F] placeholder:text-[#8E9F91] resize-y"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#607363]">
          <span>End each sentence with a period (.)</span>
          <span>Do not write your real name, school, phone, or address.</span>
        </div>
      </section>

      <PrivacyAlertBox text={draftText} matches={privacyMatches} />
    </main>
  );
}
