import { Fragment, useRef } from 'react';
import { CheckCircle2, Circle, ClipboardCheck, Sparkles } from 'lucide-react';
import type {
  BrainstormData,
  PrivacyMatch,
  ScaffoldingLevel,
  SelfCheckState,
  WritingTopic,
} from '../types.ts';
import { countSentences } from '../utils/textDiff.ts';
import { PrivacyAlertBox } from '../components/PrivacyAlertBox.tsx';
import { ListenButton } from '../components/ListenButton.tsx';
import { canSpeak } from '../utils/speech.ts';

interface WriteScreenProps {
  topic: WritingTopic;
  level: ScaffoldingLevel;
  brainstorm: BrainstormData;
  draftText: string;
  privacyMatches: PrivacyMatch[];
  selfCheck: SelfCheckState;
  onChangeDraft: (text: string) => void;
  onChangeSelfCheck: (key: keyof SelfCheckState, value: boolean) => void;
}

/** The student ticks these before asking Sprout (self-editing first, AI second). */
const SELF_CHECK_ITEMS: { key: keyof SelfCheckState; en: string; ko: string }[] = [
  { key: 'periods', en: 'Every sentence ends with a period (.)', ko: '문장 끝마다 마침표를 찍었어요' },
  { key: 'because', en: 'I wrote a reason after "because"', ko: '"because" 뒤에 이유를 썼어요' },
  { key: 'listened', en: 'I listened to my writing once', ko: '내 글을 한 번 들어 봤어요' },
];

export function WriteScreen({
  topic,
  level,
  brainstorm,
  draftText,
  privacyMatches,
  selfCheck,
  onChangeDraft,
  onChangeSelfCheck,
}: WriteScreenProps) {
  const speechSupported = canSpeak();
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

  // Fills the topic's sentence frame: the 4 "___" blanks take the Step 1 words in card order.
  const applyLevel1Frame = () => {
    const words = [brainstorm.food, brainstorm.taste, brainstorm.when, brainstorm.why].map(
      (w) => w.trim() || '___'
    );
    let i = 0;
    const filled = topic.level1Frame.replace(/___/g, () => words[i++] ?? '___');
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
          {topic.cards.map((card, i) => (
            <Fragment key={card.key}>
              {i > 0 && (
                <span className="text-[#CBDAC7]" aria-hidden="true">
                  ·
                </span>
              )}
              <span className="text-[#4D6050]">
                {card.shortLabel}:{' '}
                <strong className="text-[#1D2B1F]">{brainstorm[card.key] || '—'}</strong>
              </span>
            </Fragment>
          ))}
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

      {/* Self-check before asking Sprout */}
      <section
        aria-label="Self-check"
        className="bg-white border border-[#DCE7D9] rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <div className="leading-tight">
              <h2 className="text-sm sm:text-base font-bold text-[#1D2B1F]">
                Check it yourself first
              </h2>
              <p className="text-xs text-[#5A6D5D]">Sprout에게 보내기 전에 스스로 점검해요</p>
            </div>
          </div>
          <ListenButton
            text={draftText}
            label="Listen to my writing"
            labelKo="내 글 듣기"
            onPlay={() => onChangeSelfCheck('listened', true)}
          />
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {SELF_CHECK_ITEMS.map((item) => {
            const checked = selfCheck[item.key];
            const en =
              item.key === 'listened' && !speechSupported ? 'I read my writing aloud once' : item.en;
            const ko =
              item.key === 'listened' && !speechSupported ? '내 글을 소리 내어 한 번 읽었어요' : item.ko;
            return (
              <li key={item.key}>
                <label
                  className={`flex items-start gap-2.5 h-full px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#EDF7EA] border-[#A5D6A7]'
                      : 'bg-[#FAFDF9] border-[#E2EBE0] hover:bg-[#F2F8EF]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChangeSelfCheck(item.key, e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#2E7D32] shrink-0"
                  />
                  <span className="leading-tight">
                    <span className="block text-xs sm:text-sm font-semibold text-[#1D2B1F]">{en}</span>
                    <span className="block text-[11px] text-[#5A6D5D] mt-0.5">{ko}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
