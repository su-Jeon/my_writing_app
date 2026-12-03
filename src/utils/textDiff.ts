export interface DiffToken {
  text: string;
  changed: boolean;
}

/**
 * Computes a clean word-level comparison so changed/added words in the After
 * paragraph can be highlighted in soft green on Step 5 (Grow).
 */
export function computeAfterHighlight(before: string, after: string): DiffToken[] {
  const beforeTokens = tokenize(before);
  const afterTokens = tokenize(after);

  if (afterTokens.length === 0) return [];
  if (beforeTokens.length === 0) {
    return afterTokens.map((t) => ({ text: t, changed: t.trim().length > 0 }));
  }

  // Filter out pure whitespace for LCS matching, then map back
  const aWords = beforeTokens.filter((t) => t.trim().length > 0);
  const bWords = afterTokens.filter((t) => t.trim().length > 0);

  const m = aWords.length;
  const n = bWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (aWords[i - 1] === bWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to mark unchanged word indices in bWords
  const matchedB = new Set<number>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (aWords[i - 1] === bWords[j - 1]) {
      matchedB.add(j - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  let wordIdx = 0;
  return afterTokens.map((tok) => {
    if (tok.trim().length === 0) {
      return { text: tok, changed: false };
    }
    const isMatched = matchedB.has(wordIdx);
    wordIdx++;
    return { text: tok, changed: !isMatched };
  });
}

function tokenize(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? [];
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length;
}
