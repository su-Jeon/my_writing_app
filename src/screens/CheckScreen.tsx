import { BookOpen, Info, Languages } from 'lucide-react';
import { SPROUT_IMAGE_URL } from '../data/topics.ts';
import type { CoachFeedback, PrivacyMatch, WritingTopic } from '../types.ts';
import { YellowHighlightParagraph } from '../components/HighlightedText.tsx';
import { PrivacyAlertBox } from '../components/PrivacyAlertBox.tsx';
import { ListenButton } from '../components/ListenButton.tsx';
import { SproutThinking } from '../components/SproutThinking.tsx';

interface CheckScreenProps {
  topic: WritingTopic;
  draftText: string;
  feedback: CoachFeedback | null;
  loading: boolean;
  showKoreanHelp: boolean;
  privacyMatches: PrivacyMatch[];
  onToggleKoreanHelp: () => void;
  onRetryAnalyze: () => void;
}

export function CheckScreen({
  topic,
  draftText,
  feedback,
  loading,
  showKoreanHelp,
  privacyMatches,
  onToggleKoreanHelp,
  onRetryAnalyze,
}: CheckScreenProps) {
  const showDictionaryTip =
    feedback &&
    (feedback.praise.toLowerCase().includes('i think') ||
      feedback.fix.toLowerCase().includes('i think') ||
      feedback.question.toLowerCase().includes('i think'));

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#2E7D32]">
          Step 3 · Check · {topic.title}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
          Read Sprout&apos;s one friendly hint
        </h1>
      </div>

      {privacyMatches.length > 0 ? (
        <PrivacyAlertBox text={draftText} matches={privacyMatches} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Zone: Student's Text with ONE Yellow Highlight */}
          <section className="lg:col-span-6 bg-white border border-[#DCE7D9] rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1D2B1F]">My Writing</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#854D0E] bg-[#FEF9C3] px-2.5 py-1 rounded-lg">
                Hint 1 · Look at the yellow part
              </span>
            </div>

            <div className="rounded-2xl bg-[#FAFDF9] border border-[#E2ECE0] p-5 min-h-[200px]">
              {loading ? (
                <p className="text-base sm:text-lg leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">
                  {draftText}
                </p>
              ) : (
                <YellowHighlightParagraph
                  text={draftText}
                  highlightSubstring={feedback?.highlightText ?? ''}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#607363]">
                In Step 4, you will fix this yellow part by yourself.
              </p>
              {!loading && (
                <ListenButton text={draftText} label="Listen to my writing" labelKo="내 글 듣기" size="sm" />
              )}
            </div>
          </section>

          {/* Right Zone: Sprout's Message (Praise -> Fix -> Question) */}
          <section className="lg:col-span-6 bg-white border border-[#DCE7D9] rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-[#F4F9F2] border border-[#DCE7D9] overflow-hidden shrink-0">
                  <img
                    src={SPROUT_IMAGE_URL}
                    alt="Sprout coach"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1D2B1F]">Sprout</h2>
                  <p className="text-xs text-[#596D5C]">Your writing buddy</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleKoreanHelp}
                disabled={loading || !feedback}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showKoreanHelp
                    ? 'bg-[#2E7D32] text-white'
                    : 'bg-[#EDF5EA] hover:bg-[#DFECDC] text-[#1F5E24]'
                }`}
              >
                <Languages className="w-4 h-4 shrink-0" />
                <span>한국어 도움</span>
              </button>
            </div>

            {loading ? (
              <SproutThinking text={draftText} />
            ) : feedback ? (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <ListenButton
                    text={`${feedback.praise} ${feedback.fix} ${feedback.question}`}
                    label="Listen to Sprout"
                    labelKo="Sprout 말 듣기"
                    size="sm"
                  />
                </div>
                <div className="rounded-2xl bg-[#F7FBF6] border border-[#DCE7D9] p-5 space-y-3.5 text-base sm:text-lg leading-relaxed">
                  <div>
                    <span className="text-xs font-bold text-[#2E7D32] block mb-0.5">
                      Praise · 잘한 점
                    </span>
                    <p className="text-[#1D2B1F] font-medium">{feedback.praise}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E6EFE4]">
                    <span className="text-xs font-bold text-[#9A6700] block mb-0.5">
                      Look here · 살펴볼 곳
                    </span>
                    <p className="text-[#1D2B1F] font-medium">{feedback.fix}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E6EFE4]">
                    <span className="text-xs font-bold text-[#1F5E24] block mb-0.5">
                      Think · 생각해 볼 질문
                    </span>
                    <p className="text-[#1D2B1F] font-bold">{feedback.question}</p>
                    <p className="mt-1.5 text-xs leading-snug text-[#4D6050]">
                      Answer it in your head. Your answer is the way to fix the yellow part!
                      <span className="block text-[11px] text-[#5A6D5D]">
                        질문의 답을 생각해 보세요. 그 답이 고치는 방법이에요. Step 4에서 직접 고쳐요.
                      </span>
                    </p>
                  </div>
                </div>

                {/* Korean Help Box */}
                {showKoreanHelp && (
                  <div className="rounded-2xl bg-[#F1F7FB] border border-[#CFE2F0] p-4 space-y-2 text-sm text-[#1E3A52]">
                    <p className="text-xs font-bold text-[#235780]">한국어 도움</p>
                    <p>
                      <strong>칭찬:</strong> {feedback.koreanHelp.praiseKo}
                    </p>
                    <p>
                      <strong>고쳐 볼 곳:</strong> {feedback.koreanHelp.fixKo}
                    </p>
                    <p>
                      <strong>질문:</strong> {feedback.koreanHelp.questionKo}
                    </p>
                  </div>
                )}

                {showDictionaryTip && (
                  <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-center gap-2.5 text-xs text-[#854D0E]">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Sprout is not 100% sure. Check your dictionary or English textbook!</span>
                  </div>
                )}

                {feedback.isFallback && (
                  <div className="rounded-xl bg-[#F4F7F3] border border-[#DCE6DA] px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[#4D6050]">
                    <span>Showing Sprout&apos;s helper hint. Your writing is safe!</span>
                    <button
                      type="button"
                      onClick={onRetryAnalyze}
                      className="font-semibold text-[#2E7D32] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Try again
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F6FAF4] border border-[#E2ECE0] p-6 text-center space-y-3">
                <p className="text-sm text-[#4D6050]">
                  Sprout couldn&apos;t read your paragraph yet.
                </p>
                <button
                  type="button"
                  onClick={onRetryAnalyze}
                  className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
                >
                  Ask Sprout again
                </button>
              </div>
            )}

            {/* Required Notice on Every Feedback Screen */}
            <div className="pt-3 border-t border-[#E8EFE6] flex items-center gap-2 text-xs text-[#637666]">
              <Info className="w-4 h-4 shrink-0 text-[#7A8D7D]" />
              <span>AI can be wrong. Always think and check your own words.</span>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
