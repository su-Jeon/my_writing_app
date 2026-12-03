import { CheckCircle2, HelpCircle, Info, Languages, Lightbulb, Loader2 } from 'lucide-react';
import { SPROUT_IMAGE_URL } from '../data/topics.ts';
import type { CheckFixResult, CoachFeedback, PrivacyMatch, WritingTopic } from '../types.ts';
import { YellowHighlightParagraph } from '../components/HighlightedText.tsx';
import { PrivacyAlertBox } from '../components/PrivacyAlertBox.tsx';
import { ListenButton } from '../components/ListenButton.tsx';

interface FixScreenProps {
  topic: WritingTopic;
  originalDraft: string;
  revisedText: string;
  feedback: CoachFeedback | null;
  hintLevel: 1 | 2 | 3;
  showKoreanHelp: boolean;
  checkingFix: boolean;
  checkResult: CheckFixResult | null;
  privacyMatches: PrivacyMatch[];
  onChangeRevised: (text: string) => void;
  onMoreHint: () => void;
  onToggleKoreanHelp: () => void;
  onCheckMyFix: () => void;
}

export function FixScreen({
  topic,
  originalDraft,
  revisedText,
  feedback,
  hintLevel,
  showKoreanHelp,
  checkingFix,
  checkResult,
  privacyMatches,
  onChangeRevised,
  onMoreHint,
  onToggleKoreanHelp,
  onCheckMyFix,
}: FixScreenProps) {
  const hasChanged = revisedText.trim() !== originalDraft.trim();

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#2E7D32]">
            Step 4 · Fix · {topic.title}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
            Fix the yellow part by yourself
          </h1>
        </div>
        <div className="text-sm font-semibold text-[#4D6050] tabular-nums">
          Hints opened: {hintLevel} / 3
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Yellow Highlight Reference + Editable Writing Box */}
        <section className="lg:col-span-7 space-y-4">
          {/* Keep the yellow highlight visible as reference */}
          {feedback && (
            <div className="bg-[#FFFDF2] border border-[#F3E29A] rounded-2xl p-4 sm:p-5 space-y-1.5">
              <p className="text-xs font-bold text-[#854D0E]">
                Look here (yellow part from your draft):
              </p>
              <YellowHighlightParagraph
                text={originalDraft}
                highlightSubstring={feedback.highlightText}
              />
            </div>
          )}

          {/* Student's Editable Box */}
          <div className="bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 space-y-4">
            <label
              htmlFor="fix-writing-box"
              className="flex items-center justify-between text-sm font-semibold text-[#3C5040]"
            >
              <span>Edit My Writing</span>
              <span className="text-xs font-normal text-[#637666]">
                Change the yellow part below
              </span>
            </label>

            <textarea
              id="fix-writing-box"
              value={revisedText}
              onChange={(e) => onChangeRevised(e.target.value)}
              rows={7}
              maxLength={2500}
              className="w-full rounded-2xl bg-[#FAFDF9] border border-[#CBDAC7] focus:border-[#2E7D32] focus:bg-white focus:outline-none p-4 sm:p-5 text-lg leading-relaxed text-[#1D2B1F] resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
              <ListenButton text={revisedText} label="Listen to my new writing" labelKo="고친 글 듣기" />
              <button
                type="button"
                onClick={onCheckMyFix}
                disabled={checkingFix || !hasChanged || privacyMatches.length > 0}
                className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
                  checkingFix || !hasChanged || privacyMatches.length > 0
                    ? 'bg-[#E5ECE3] text-[#7D8E80] cursor-not-allowed'
                    : 'bg-[#1F5E24] hover:bg-[#184B1C] text-white cursor-pointer'
                }`}
              >
                {checkingFix ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sprout is checking...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Check my fix</span>
                  </>
                )}
              </button>
              </div>

              {checkingFix && (
                <span className="text-xs text-[#4D6050]" role="status">
                  Sprout is reading your new sentence… · 고친 문장을 읽고 있어요
                </span>
              )}

              {!hasChanged && !checkingFix && (
                <span className="text-xs text-[#637666]">
                  Edit your text first, then check or press Next.
                </span>
              )}
            </div>

            {/* Check Result Banner (No red color or X marks!) */}
            {checkResult && (
              <div
                className={`rounded-2xl p-4 border space-y-1 ${
                  checkResult.isFixed
                    ? 'bg-[#EDF7EA] border-[#A5D6A7] text-[#14532D]'
                    : 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]'
                }`}
              >
                <p className="font-bold text-sm sm:text-base">{checkResult.shortFeedback}</p>
                {showKoreanHelp && (
                  <p className="text-xs sm:text-sm opacity-90">{checkResult.shortFeedbackKo}</p>
                )}
              </div>
            )}
          </div>

          <PrivacyAlertBox text={revisedText} matches={privacyMatches} />
        </section>

        {/* Right Zone: Sprout Hint Ladder (Hint 1 -> Hint 2 -> Hint 3) */}
        <aside className="lg:col-span-5 bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#F4F9F2] border border-[#DCE7D9] overflow-hidden shrink-0">
                <img
                  src={SPROUT_IMAGE_URL}
                  alt="Sprout"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1D2B1F]">Sprout&apos;s Hint Ladder</h2>
                <p className="text-xs text-[#596D5C]">One small hint at a time</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleKoreanHelp}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showKoreanHelp
                  ? 'bg-[#2E7D32] text-white'
                  : 'bg-[#EDF5EA] hover:bg-[#DFECDC] text-[#1F5E24]'
              }`}
            >
              <Languages className="w-4 h-4 shrink-0" />
              <span>한국어 도움</span>
            </button>
          </div>

          {/* Hint 1 */}
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#F3E29A] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#854D0E]">
              <Lightbulb className="w-4 h-4" />
              <span>Hint 1 · Look here</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#1D2B1F]">
              {feedback?.fix} {feedback?.question}
            </p>
            {showKoreanHelp && feedback && (
              <p className="text-xs text-[#5B4A1E] pt-1">
                {feedback.koreanHelp.fixKo} {feedback.koreanHelp.questionKo}
              </p>
            )}
          </div>

          {/* Hint 2 (revealed when hintLevel >= 2) */}
          {hintLevel >= 2 && feedback && (
            <div className="rounded-2xl bg-[#F4F9F2] border border-[#CFE2CB] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F5E24]">
                <HelpCircle className="w-4 h-4" />
                <span>Hint 2 · Check the rule</span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-[#1D2B1F]">
                {feedback.hint2}
              </p>
              {showKoreanHelp && (
                <p className="text-xs text-[#3C5640] pt-1">{feedback.hint2Ko}</p>
              )}
            </div>
          )}

          {/* Hint 3 (revealed when hintLevel >= 3 — different pattern sentence) */}
          {hintLevel >= 3 && feedback && (
            <div className="rounded-2xl bg-[#F1F7FB] border border-[#CFE2F0] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#235780]">
                <Lightbulb className="w-4 h-4" />
                <span>Hint 3 · Similar pattern (different sentence)</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#143652]">
                &ldquo;{feedback.hint3}&rdquo;
              </p>
              <ListenButton text={feedback.hint3} label="Listen" labelKo="예문 듣기" size="sm" />
              {showKoreanHelp && (
                <p className="text-xs text-[#2B4E6B] pt-1">{feedback.hint3Ko}</p>
              )}
            </div>
          )}

          {/* More hint button */}
          {hintLevel < 3 ? (
            <button
              type="button"
              onClick={onMoreHint}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-[#EDF5EA] hover:bg-[#DFECDC] border border-[#CFE2CB] text-[#1F5E24] font-bold text-sm transition-colors cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>More hint (Hint {hintLevel + 1})</span>
            </button>
          ) : (
            <p className="text-xs text-[#596D5C] text-center">
              You opened all 3 hints. A sample paragraph will unlock in Step 5!
            </p>
          )}

          {/* Required Notice on Every Feedback Screen */}
          <div className="pt-3 border-t border-[#E8EFE6] flex items-center gap-2 text-xs text-[#637666]">
            <Info className="w-4 h-4 shrink-0 text-[#7A8D7D]" />
            <span>AI can be wrong. Sample paragraph is hidden until Step 5.</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
