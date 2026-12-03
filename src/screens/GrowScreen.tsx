import { BookOpen, CheckCircle2, LogIn, Sparkles, Sprout } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ScaffoldingLevel, WritingTopic } from '../types.ts';
import { GreenDiffParagraph } from '../components/HighlightedText.tsx';

interface GrowScreenProps {
  user: User | null;
  topic: WritingTopic;
  currentLevel: ScaffoldingLevel;
  nextLevel: ScaffoldingLevel;
  firstDraft: string;
  finalText: string;
  hintsUsed: number;
  highestHintLevel: 1 | 2 | 3;
  fixedOnFirstTry: boolean;
  whatIChanged: string;
  showSample: boolean;
  saving: boolean;
  saved: boolean;
  saveError: string | null;
  onChangeWhatIChanged: (val: string) => void;
  onToggleSample: () => void;
  onSaveRecord: () => void;
  onGoogleLogin: () => void;
  onStartNextTopic: () => void;
  onOpenRecords: () => void;
}

export function buildAiHelpSummary(hintsUsed: number, highestHintLevel: 1 | 2 | 3): string {
  const hintWord = hintsUsed === 1 ? 'hint' : 'hints';
  const label =
    highestHintLevel === 1
      ? 'Hint 1 (Yellow highlight + question)'
      : highestHintLevel === 2
        ? 'Hint 2 (Rule question)'
        : 'Hint 3 (Different pattern example)';
  return `${hintsUsed} ${hintWord} used · Highest level: ${label}`;
}

export function GrowScreen({
  user,
  topic,
  currentLevel,
  nextLevel,
  firstDraft,
  finalText,
  hintsUsed,
  highestHintLevel,
  fixedOnFirstTry,
  whatIChanged,
  showSample,
  saving,
  saved,
  saveError,
  onChangeWhatIChanged,
  onToggleSample,
  onSaveRecord,
  onGoogleLogin,
  onStartNextTopic,
  onOpenRecords,
}: GrowScreenProps) {
  const aiHelpSummary = buildAiHelpSummary(hintsUsed, highestHintLevel);
  const leveledUp = nextLevel > currentLevel;
  const leveledDown = nextLevel < currentLevel;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#2E7D32]">
            Step 5 · Grow · {topic.title}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
            Look how your writing grew!
          </h1>
        </div>

        {/* Automatic Level Progression Banner */}
        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#EDF7EA] border border-[#B6DDB2] text-sm font-semibold text-[#1F5E24]">
          <Sprout className="w-5 h-5 shrink-0" />
          <span>
            {leveledUp
              ? `Level Up! Next topic starts at Level ${nextLevel} 🌿`
              : leveledDown
                ? `Next topic starts at Level ${nextLevel} for extra support 🌱`
                : fixedOnFirstTry && currentLevel === 3
                  ? `Awesome! Staying strong at Level 3 🌸`
                  : `Next topic stays at Level ${nextLevel} 🌱`}
          </span>
        </div>
      </div>

      {/* Side-by-Side Before / After Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#526555]">Before · First Draft</h2>
            <span className="text-xs text-[#6B7E6E]">Step 2</span>
          </div>
          <div className="flex-1 rounded-2xl bg-[#F8FAF7] border border-[#E5EEE2] p-4 sm:p-5">
            <p className="text-base sm:text-lg leading-relaxed text-[#465749] whitespace-pre-wrap">
              {firstDraft}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#9CD199] rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1F5E24]">After · My Final Writing</h2>
            <span className="text-xs font-semibold text-[#1F5E24] bg-[#DCFCE7] px-2.5 py-1 rounded-lg">
              Changed words in green
            </span>
          </div>
          <div className="flex-1 rounded-2xl bg-[#F7FDF6] border border-[#CBE8C8] p-4 sm:p-5">
            <GreenDiffParagraph before={firstDraft} after={finalText} />
          </div>
        </div>
      </section>

      {/* Reflection Note + AI Helped Me With Box */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* What I changed note box */}
        <div className="lg:col-span-7 bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 space-y-3">
          <label htmlFor="what-i-changed" className="block text-base font-bold text-[#1D2B1F]">
            What I changed
          </label>
          <p className="text-xs sm:text-sm text-[#5A6D5D]">
            Write one short note about what you fixed yourself (English or Korean is okay!).
          </p>
          <textarea
            id="what-i-changed"
            value={whatIChanged}
            onChange={(e) => onChangeWhatIChanged(e.target.value)}
            rows={3}
            maxLength={500}
            disabled={saved}
            placeholder='Example: I changed "it have" to "it has" / because 뒤에 이유를 썼어요.'
            className="w-full rounded-2xl bg-[#FAFDF9] border border-[#CBDAC7] focus:border-[#2E7D32] focus:bg-white focus:outline-none p-4 text-base text-[#1D2B1F] placeholder:text-[#8A9B8D] disabled:opacity-70"
          />
        </div>

        {/* AI helped me with box (Mandatory Transparency) */}
        <div className="lg:col-span-5 bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-base font-bold text-[#1D2B1F]">
              <Sparkles className="w-5 h-5 text-[#2E7D32]" />
              <h2>AI helped me with</h2>
            </div>
            <div className="rounded-2xl bg-[#F4F9F2] border border-[#DCE7D9] p-4 space-y-1.5 text-sm text-[#2D3F30]">
              <p className="font-semibold tabular-nums">{aiHelpSummary}</p>
              <p className="text-xs text-[#5A6D5D]">
                {fixedOnFirstTry
                  ? 'You fixed the yellow point on your first try using only Hint 1!'
                  : 'Sprout gave hints only. You fixed the writing yourself!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSample}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EDF5EA] hover:bg-[#DFECDC] text-[#1F5E24] font-bold text-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{showSample ? 'Hide sample paragraph' : 'See a sample'}</span>
          </button>
        </div>
      </section>

      {/* Model Sample Paragraph (Shown ONLY at Step 5 when pressed) */}
      {showSample && (
        <section className="bg-[#FFFDF5] border border-[#EEDFA4] rounded-3xl p-5 sm:p-6 space-y-2">
          <p className="text-xs font-bold text-[#854D0E]">
            Sample Paragraph · {topic.title}
          </p>
          <p className="text-base sm:text-lg leading-relaxed text-[#1D2B1F] font-medium">
            {topic.sampleParagraph}
          </p>
          <p className="text-xs text-[#6B5D2E]">
            Compare this sample with your own sentences to see new ideas for next time!
          </p>
        </section>
      )}

      {/* Save / Login / Completion Bar */}
      <section className="bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6">
        {saved ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#1F5E24] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </span>
              <div>
                <p className="font-bold text-[#14532D] text-base">
                  Saved to My Records!
                </p>
                <p className="text-sm text-[#4D6050]">
                  Great job growing your English sentences today.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenRecords}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#EDF5EA] hover:bg-[#DFECDC] text-[#1F5E24] font-bold text-sm transition-colors cursor-pointer"
              >
                Open My Records
              </button>
              <button
                type="button"
                onClick={onStartNextTopic}
                className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#2E7D32] hover:bg-[#236527] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Start Next Topic (Level {nextLevel})
              </button>
            </div>
          </div>
        ) : !user ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="font-bold text-[#1D2B1F] text-base">
                Log in with Google to save this writing record
              </p>
              <p className="text-sm text-[#5A6D5D]">
                Your text stays safe right here while you sign in.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoogleLogin}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#2E7D32] hover:bg-[#236527] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Log in with Google</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="font-bold text-[#1D2B1F] text-base">Ready to save?</p>
              <p className="text-sm text-[#5A6D5D]">
                {whatIChanged.trim().length === 0
                  ? 'Fill in "What I changed" above to enable Save.'
                  : 'Saves your Before & After drafts, hints used, level, and note.'}
              </p>
              {saveError && (
                <p className="text-xs font-medium text-[#B45309] pt-1">{saveError}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onSaveRecord}
              disabled={saving || whatIChanged.trim().length === 0}
              className={`min-h-[50px] px-7 py-3 rounded-2xl font-bold text-base transition-colors ${
                saving || whatIChanged.trim().length === 0
                  ? 'bg-[#D6DFD4] text-[#7A8B7D] cursor-not-allowed'
                  : 'bg-[#2E7D32] hover:bg-[#236527] text-white cursor-pointer'
              }`}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
