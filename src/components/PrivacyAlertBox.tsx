import { ShieldAlert } from 'lucide-react';
import type { PrivacyMatch } from '../types.ts';
import { PRIVACY_WARNING_EN, PRIVACY_WARNING_KO } from '../utils/privacyCheck.ts';
import { OrangePrivacyParagraph } from './HighlightedText.tsx';

interface PrivacyAlertBoxProps {
  text: string;
  matches: PrivacyMatch[];
}

export function PrivacyAlertBox({ text, matches }: PrivacyAlertBoxProps) {
  if (matches.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-5 space-y-3"
    >
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </span>
        <div className="space-y-1">
          <p className="font-bold text-[#9A3412] text-base leading-snug">
            {PRIVACY_WARNING_EN}
          </p>
          <p className="text-sm text-[#B45309]">{PRIVACY_WARNING_KO}</p>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#FED7AA] p-4">
        <p className="text-xs font-semibold text-[#9A3412] mb-1.5">
          Check the orange words and remove them before sending to Sprout:
        </p>
        <OrangePrivacyParagraph text={text} matches={matches} />
      </div>
    </div>
  );
}
