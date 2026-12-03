import { ArrowLeft, BookOpen, LogIn, Sparkles } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { WritingRecord } from '../types.ts';
import { GreenDiffParagraph } from '../components/HighlightedText.tsx';

interface RecordsScreenProps {
  user: User | null;
  records: WritingRecord[];
  loading: boolean;
  onGoogleLogin: () => void;
  onGoHome: () => void;
}

export function RecordsScreen({
  user,
  records,
  loading,
  onGoogleLogin,
  onGoHome,
}: RecordsScreenProps) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#2E7D32]">My Learning Portfolio</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">My Records</h1>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#E6ECE4] hover:bg-[#D8E2D5] text-[#2C3C2F] font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      {!user ? (
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EAF4E6] text-[#2E7D32] flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#1D2B1F]">
            Log in with Google to see your saved writing
          </h2>
          <p className="text-sm text-[#5A6D5D] max-w-md mx-auto">
            Every time you press Save in Step 5, your first draft, final writing, and growth note appear here.
          </p>
          <button
            type="button"
            onClick={onGoogleLogin}
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-2xl bg-[#2E7D32] hover:bg-[#236527] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Log in with Google</span>
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-8 text-center text-sm text-[#5A6D5D]">
          Loading your writing records...
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-8 sm:p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#1D2B1F]">No saved records yet</h2>
          <p className="text-sm text-[#5A6D5D]">
            Finish Steps 1 to 5 and press Save to plant your first writing record!
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* One flower 🌸 for each finished topic */}
          <section className="bg-white border border-[#CFE2CB] rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#2E7D32]">My Flower Garden</p>
              <h2 className="text-lg font-bold text-[#1D2B1F] tabular-nums">
                {records.length} {records.length === 1 ? 'flower' : 'flowers'} bloomed
              </h2>
              <p className="text-xs text-[#5A6D5D]">
                Every finished topic grows one new flower in your garden!
              </p>
            </div>
            <div
              className="flex flex-wrap items-center gap-2 text-2xl sm:text-3xl"
              aria-label={`${records.length} flowers for ${records.length} finished topics`}
            >
              {records.map((rec) => (
                <span
                  key={rec.id}
                  title={`${rec.topic} (${rec.date})`}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#FFF5F8] border border-[#F8D4E2]"
                >
                  🌸
                </span>
              ))}
            </div>
          </section>

          {records.map((rec) => (
            <article
              key={rec.id}
              className="bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8EFE6]">
                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-xl bg-[#FFF5F8] border border-[#F8D4E2] flex items-center justify-center text-xl shrink-0"
                    aria-hidden="true"
                  >
                    🌸
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-[#1D2B1F]">{rec.topic}</h2>
                    <p className="text-xs text-[#5E7161] tabular-nums">
                      {rec.date} · Level {rec.level} → Next Level {rec.nextLevel} · {rec.hintsUsed}{' '}
                      {rec.hintsUsed === 1 ? 'hint' : 'hints'} used · 💧 {rec.waterDrops} drops
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#2E7D32]">
                  {rec.fixedOnFirstTry ? 'Fixed on first try' : 'Self-revised'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F8FAF7] border border-[#E5EEE2] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#5A6D5D]">Before · First Draft</p>
                  <p className="text-sm sm:text-base text-[#3D4E40] leading-relaxed whitespace-pre-wrap">
                    {rec.firstDraft}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F7FDF6] border border-[#CBE8C8] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#1F5E24]">After · Final Writing</p>
                  <GreenDiffParagraph before={rec.firstDraft} after={rec.finalText} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-[#FAFDF9] border border-[#E5EEE2] p-3.5">
                  <span className="text-xs font-bold text-[#4D6050] block mb-1">
                    What I changed
                  </span>
                  <p className="text-[#1D2B1F]">{rec.whatIChanged}</p>
                </div>
                <div className="rounded-2xl bg-[#F4F9F2] border border-[#DCE7D9] p-3.5">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F5E24] mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI helped me with
                  </span>
                  <p className="text-[#1D2B1F]">{rec.aiHelpSummary}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
