import { BookOpen, LogIn, LogOut, Play, Shield, Sprout } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SPROUT_IMAGE_URL } from '../data/topics.ts';
import type { ScaffoldingLevel, WritingTopic } from '../types.ts';
import { CardVisual } from '../components/CardVisual.tsx';

interface StartScreenProps {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  level: ScaffoldingLevel;
  topics: WritingTopic[];
  selectedTopicIndex: number;
  hasInProgressDraft: boolean;
  onSelectTopic: (idx: number) => void;
  onGoogleLogin: () => void;
  onSignOut: () => void;
  onStartWriting: () => void;
  onOpenRecords: () => void;
}

export function StartScreen({
  user,
  authLoading,
  authError,
  level,
  topics,
  selectedTopicIndex,
  hasInProgressDraft,
  onSelectTopic,
  onGoogleLogin,
  onSignOut,
  onStartWriting,
  onOpenRecords,
}: StartScreenProps) {
  const topic = topics[selectedTopicIndex] ?? topics[0];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Sprout Character + Greeting + Login + Primary Actions */}
        <section className="lg:col-span-6 bg-white border border-[#DCE7D9] rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#F4F9F2] border border-[#DCE7D9] overflow-hidden shrink-0 flex items-center justify-center">
                <img
                  src={SPROUT_IMAGE_URL}
                  alt="Sprout, your friendly plant writing coach"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#2E7D32]">
                  Grade 6 English Writing Coach
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#1D2B1F] tracking-tight">
                  Grow My Words
                </h1>
                <p className="text-sm sm:text-base text-[#4A5D4D] leading-relaxed">
                  Hi! I&apos;m <strong>Sprout</strong>. Write step by step, get one small hint, and fix your sentences yourself!
                </p>
              </div>
            </div>

            {/* Google Login Section */}
            <div className="pt-4 border-t border-[#E8EFE6] flex flex-wrap items-center justify-between gap-3">
              {user ? (
                <div className="flex items-center justify-between w-full gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF4E6] text-[#1F5E24] font-bold flex items-center justify-center shrink-0">
                      {(user.displayName || 'S').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D2B1F] truncate">
                        {user.displayName || 'Student'}
                      </p>
                      <p className="text-xs text-[#596D5C] truncate">
                        Signed in · Level {level}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF3EC] hover:bg-[#E1EAE0] text-[#334536] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-2">
                  <button
                    type="button"
                    onClick={onGoogleLogin}
                    disabled={authLoading}
                    className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-3 rounded-2xl bg-white hover:bg-[#F3F8F1] border border-[#C5D6C1] text-[#1D2B1F] font-semibold text-sm sm:text-base transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
                  >
                    <LogIn className="w-5 h-5 text-[#2E7D32]" />
                    <span>{authLoading ? 'Signing in...' : 'Log in with Google'}</span>
                  </button>
                  <p className="text-xs text-[#5E7161] text-center">
                    Log in to save your writing growth and level progress.
                  </p>
                </div>
              )}
              {authError && (
                <p className="text-xs text-[#B45309] bg-[#FFF7ED] border border-[#FED7AA] rounded-xl px-3 py-2 w-full">
                  {authError}
                </p>
              )}
            </div>

            {/* Privacy Warning Box (Required on Start screen) */}
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="w-5 h-5" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#78350F]">
                  Privacy Rule · 개인정보 보호
                </p>
                <p className="text-sm text-[#92400E] leading-relaxed">
                  Do not write your real name, school, phone number, or address.
                </p>
                <p className="text-xs text-[#B45309]">
                  실명, 학교 이름, 전화번호, 주소는 쓰지 마세요.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onStartWriting}
              className="inline-flex items-center justify-center gap-2 min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#2E7D32] hover:bg-[#236527] text-white font-bold text-base sm:text-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasInProgressDraft ? 'Continue' : 'Start'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenRecords}
              className="inline-flex items-center justify-center gap-2 min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#EDF4EB] hover:bg-[#DFECDC] text-[#1F5E24] font-bold text-base sm:text-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
            >
              <BookOpen className="w-5 h-5" />
              <span>My Records</span>
            </button>
          </div>
        </section>

        {/* Right Column: Today's Topic Card */}
        <section className="lg:col-span-6 bg-white border border-[#DCE7D9] rounded-3xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="aspect-[4/3] max-h-[280px] w-full bg-[#F3F8F1] overflow-hidden relative">
              <CardVisual
                imageUrl={topic.cards[0].imageUrl}
                alt={topic.title}
                emoji={topic.emoji}
                emojiClassName="text-8xl"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#2E7D32]">
                  Today&apos;s Topic · 5 Small Steps
                </span>
                {topics.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F0F5EE] rounded-lg">
                    {topics.map((t, idx) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelectTopic(idx)}
                        title={t.title}
                        aria-label={t.title}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          selectedTopicIndex === idx
                            ? 'bg-white text-[#1D2B1F] shadow-2xs'
                            : 'text-[#5A6D5D] hover:text-[#1D2B1F]'
                        }`}
                      >
                        <span aria-hidden="true">{t.emoji}</span> {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
                  {topic.title}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5D4D] leading-relaxed">
                  {topic.subtitle}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E8EFE6] grid grid-cols-5 gap-2 text-center text-xs text-[#4A5D4D]">
                <div>
                  <p className="font-bold text-[#1D2B1F]">1. Brainstorm</p>
                  <p className="text-[11px] text-[#667A69]">4 cards</p>
                </div>
                <div>
                  <p className="font-bold text-[#1D2B1F]">2. Write</p>
                  <p className="text-[11px] text-[#667A69]">Level {level}</p>
                </div>
                <div>
                  <p className="font-bold text-[#1D2B1F]">3. Check</p>
                  <p className="text-[11px] text-[#667A69]">1 hint</p>
                </div>
                <div>
                  <p className="font-bold text-[#1D2B1F]">4. Fix</p>
                  <p className="text-[11px] text-[#667A69]">By myself</p>
                </div>
                <div>
                  <p className="font-bold text-[#1D2B1F]">5. Grow</p>
                  <p className="text-[11px] text-[#667A69]">Save</p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-4 bg-[#F7FAF5] border-t border-[#E8EFE6] flex items-center gap-2.5 text-xs sm:text-sm text-[#4A5D4D]">
            <Sprout className="w-4 h-4 text-[#2E7D32] shrink-0" />
            <span>
              Your writing support right now:{' '}
              <strong className="text-[#1D2B1F]">
                {level === 1
                  ? 'Level 1 · Sentence Frame'
                  : level === 2
                    ? 'Level 2 · Word Bank'
                    : 'Level 3 · Free Writing Checklist'}
              </strong>
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
