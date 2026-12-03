import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface BottomNavProps {
  onBack: () => void;
  onNext: () => void;
  backLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  helperText?: string;
  isSaveButton?: boolean;
}

export function BottomNav({
  onBack,
  onNext,
  backLabel = 'Back',
  nextLabel = 'Next',
  nextDisabled = false,
  nextLoading = false,
  helperText,
  isSaveButton = false,
}: BottomNavProps) {
  return (
    <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-sm border-t border-[#DCE7D9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 min-w-[128px] sm:min-w-[156px] min-h-[52px] px-6 py-3 rounded-2xl bg-[#E6ECE4] hover:bg-[#D8E2D5] text-[#2C3C2F] font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6452]"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
          <span>{backLabel}</span>
        </button>

        {helperText ? (
          <p className="hidden md:block text-sm text-[#566859] text-center truncate max-w-md">
            {helperText}
          </p>
        ) : (
          <div className="hidden md:block" />
        )}

        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled || nextLoading}
          className={`inline-flex items-center justify-center gap-2 min-w-[144px] sm:min-w-[172px] min-h-[52px] px-7 py-3 rounded-2xl font-semibold text-base transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32] ${
            nextDisabled || nextLoading
              ? 'bg-[#D6DFD4] text-[#7A8B7D] cursor-not-allowed'
              : 'bg-[#2E7D32] hover:bg-[#236527] text-white cursor-pointer shadow-xs'
          }`}
        >
          <span>{nextLoading ? 'Sprout is thinking...' : nextLabel}</span>
          {!nextLoading &&
            (isSaveButton ? (
              <Check className="w-5 h-5 shrink-0" />
            ) : (
              <ArrowRight className="w-5 h-5 shrink-0" />
            ))}
        </button>
      </div>
    </footer>
  );
}
