import type { PrivacyMatch } from '../types.ts';
import { computeAfterHighlight } from '../utils/textDiff.ts';

export function YellowHighlightParagraph({
  text,
  highlightSubstring,
}: {
  text: string;
  highlightSubstring: string;
}) {
  if (!highlightSubstring || !text) {
    return <p className="text-lg leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">{text}</p>;
  }

  let idx = text.indexOf(highlightSubstring);
  if (idx === -1) {
    idx = text.toLowerCase().indexOf(highlightSubstring.toLowerCase());
  }

  if (idx === -1) {
    return <p className="text-lg leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">{text}</p>;
  }

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlightSubstring.length);
  const after = text.slice(idx + highlightSubstring.length);

  return (
    <p className="text-lg sm:text-[19px] leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">
      {before}
      <mark className="bg-[#FEF08A] text-[#1D2B1F] px-1.5 py-0.5 rounded-md font-medium">
        {match}
      </mark>
      {after}
    </p>
  );
}

export function OrangePrivacyParagraph({
  text,
  matches,
}: {
  text: string;
  matches: PrivacyMatch[];
}) {
  if (!matches.length) {
    return <p className="text-base leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">{text}</p>;
  }

  const parts: { text: string; flagged: boolean }[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) {
      parts.push({ text: text.slice(cursor, m.start), flagged: false });
    }
    parts.push({ text: text.slice(m.start, m.end), flagged: true });
    cursor = m.end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), flagged: false });
  }

  return (
    <p className="text-base leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">
      {parts.map((part, idx) =>
        part.flagged ? (
          <mark
            key={idx}
            className="bg-[#FDBA74] text-[#7C2D12] px-1.5 py-0.5 rounded-md font-semibold"
          >
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        )
      )}
    </p>
  );
}

export function GreenDiffParagraph({ before, after }: { before: string; after: string }) {
  const tokens = computeAfterHighlight(before, after);
  return (
    <p className="text-base sm:text-lg leading-relaxed text-[#1D2B1F] whitespace-pre-wrap">
      {tokens.map((tok, idx) =>
        tok.changed ? (
          <mark
            key={idx}
            className="bg-[#BBF7D0] text-[#14532D] px-1 py-0.5 rounded font-semibold"
          >
            {tok.text}
          </mark>
        ) : (
          <span key={idx}>{tok.text}</span>
        )
      )}
    </p>
  );
}
