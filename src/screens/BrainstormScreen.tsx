import { Check } from 'lucide-react';
import type { BrainstormData, WritingTopic } from '../types.ts';
import { CardVisual } from '../components/CardVisual.tsx';

interface BrainstormScreenProps {
  topic: WritingTopic;
  brainstorm: BrainstormData;
  onChange: (key: keyof BrainstormData, value: string) => void;
}

export function BrainstormScreen({ topic, brainstorm, onChange }: BrainstormScreenProps) {
  const filledCount = Object.values(brainstorm).filter((v) => v.trim().length > 0).length;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#2E7D32]">
            Step 1 · Brainstorm · {topic.title}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
            Plant your ideas in 4 picture cards
          </h1>
          <p className="text-sm sm:text-base text-[#4D6050]">
            Write short words or tap a helper word to get started.
          </p>
        </div>
        <div className="text-sm font-semibold text-[#2E7D32] tabular-nums">
          {filledCount} / 4 cards ready
        </div>
      </div>

      {/* 2x2 Tablet Landscape Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {topic.cards.map((card, index) => {
          const val = brainstorm[card.key];
          const isFilled = val.trim().length > 0;
          return (
            <div
              key={card.key}
              className={`bg-white rounded-3xl border transition-colors overflow-hidden flex flex-col ${
                isFilled ? 'border-[#81C784]' : 'border-[#DCE7D9]'
              }`}
            >
              <div className="grid grid-cols-12 items-stretch">
                <div className="col-span-5 bg-[#F4F8F2] relative min-h-[150px]">
                  <CardVisual imageUrl={card.imageUrl} alt={card.imageAlt} emoji={card.emoji} />
                </div>
                <div className="col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#5A6D5D] tabular-nums">
                        Card {index + 1}
                      </span>
                      {isFilled && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E7D32]">
                          <Check className="w-3.5 h-3.5" />
                          Ready
                        </span>
                      )}
                    </div>
                    <label
                      htmlFor={`brainstorm-${card.key}`}
                      className="block text-lg font-bold text-[#1D2B1F] leading-snug"
                    >
                      {card.question}
                    </label>
                    <p className="text-xs text-[#637666] mt-0.5">{card.questionKo}</p>
                  </div>

                  <input
                    id={`brainstorm-${card.key}`}
                    type="text"
                    value={val}
                    maxLength={120}
                    onChange={(e) => onChange(card.key, e.target.value)}
                    placeholder={card.placeholder}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#CBDAC7] focus:border-[#2E7D32] focus:bg-white focus:outline-none text-base text-[#1D2B1F] placeholder:text-[#8A9B8D]"
                  />
                </div>
              </div>

              {/* Own-words card (no helper words): the student writes the reason themselves */}
              {card.quickWords.length === 0 ? (
                <div className="px-4 py-3 bg-[#FFFDF2] border-t border-[#F3E29A] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-xs font-bold text-[#854D0E]">✏️ Write your own reason</span>
                  <span className="text-xs text-[#6B5A2A]">내 말로 이유를 써요. 틀려도 괜찮아요!</span>
                </div>
              ) : (
              /* Tap-to-fill helper word suggestions */
              <div className="px-4 py-3 bg-[#F8FBF6] border-t border-[#E8EFE6] flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-[#607363] mr-1">Ideas:</span>
                {card.quickWords.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => onChange(card.key, word)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      val.trim().toLowerCase() === word.toLowerCase()
                        ? 'bg-[#2E7D32] text-white'
                        : 'bg-white border border-[#D4E2D0] text-[#2F4332] hover:bg-[#EAF4E6]'
                    }`}
                  >
                    {word}
                  </button>
                ))}
              </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
