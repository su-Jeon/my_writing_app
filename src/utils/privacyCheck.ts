import type { PrivacyMatch } from '../types.ts';

export const PRIVACY_WARNING_EN =
  'Please do not write your real name, school, phone number, or address. Rewrite without them.';
export const PRIVACY_WARNING_KO =
  '실명, 학교 이름, 전화번호, 주소는 쓰지 말고 다시 고쳐 써 주세요.';

const KOREAN_SURNAMES =
  'Kim|Lee|Park|Choi|Jung|Jeong|Kang|Cho|Yoon|Yun|Jang|Lim|Im|Han|Shin|Seo|Kwon|Hwang|Ahn|Song|Yoo|Yu|Hong|Jeon|Ko|Moon|Yang|Son|Bae|Baek|Heo|Nam|Sim|Noh|Ha|Kwak|Sung|Cha|Joo|Woo|Koo|Min|Ryu|Na|Jin|Ji|Oh';

const SAFE_I_AM_WORDS = new Set([
  'happy',
  'hungry',
  'full',
  'eating',
  'cooking',
  'making',
  'from',
  'korean',
  'a',
  'an',
  'the',
  'so',
  'very',
  'really',
  'good',
  'fine',
  'ok',
  'okay',
  'great',
  'excited',
  'twelve',
  'eleven',
  'ten',
  'thirteen',
  'in',
  'at',
  'ready',
  'glad',
  'sure',
  'not',
]);

export function detectPrivacyIssues(text: string): PrivacyMatch[] {
  if (!text || !text.trim()) return [];
  const rawMatches: PrivacyMatch[] = [];

  const addMatches = (regex: RegExp, category: PrivacyMatch['category'], groupIndex = 0) => {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const matchedStr = groupIndex > 0 && m[groupIndex] ? m[groupIndex] : m[0];
      const offset = groupIndex > 0 && m[groupIndex] ? m.index + m[0].indexOf(m[groupIndex]) : m.index;
      if (matchedStr && matchedStr.trim().length > 0) {
        rawMatches.push({
          start: offset,
          end: offset + matchedStr.length,
          text: matchedStr,
          category,
        });
      }
      if (m.index === regex.lastIndex) regex.lastIndex++;
    }
  };

  // 1. Names: "My name is ...", "Call me ...", Korean full romanized names, Hangul name intros
  addMatches(/\bmy name is\s+([A-Za-z가-힣]+(?:\s+[A-Za-z가-힣]+){0,2})/gi, 'name', 1);
  addMatches(/\bcall me\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g, 'name', 1);
  addMatches(
    new RegExp(`\\b(?:${KOREAN_SURNAMES})\\s+[A-Z][a-z]{1,12}(?:-[A-Za-z]{1,10})?\\b`, 'g'),
    'name'
  );
  addMatches(/(?:내|제)\s*이름은\s*([가-힣]{2,4})/g, 'name', 1);

  // "I am <Capitalized Name>" (skip common adjectives/words)
  const iamRegex = /\b(?:I am|I'm)\s+([A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,14})?)\b/g;
  let iamMatch: RegExpExecArray | null;
  while ((iamMatch = iamRegex.exec(text)) !== null) {
    const candidate = iamMatch[1];
    const firstWord = candidate.split(/\s+/)[0].toLowerCase();
    if (!SAFE_I_AM_WORDS.has(firstWord)) {
      const offset = iamMatch.index + iamMatch[0].indexOf(candidate);
      rawMatches.push({
        start: offset,
        end: offset + candidate.length,
        text: candidate,
        category: 'name',
      });
    }
  }

  // 2. School names (English & Korean)
  addMatches(
    /\b([A-Za-z0-9-]+(?:\s+[A-Za-z0-9-]+){0,2}\s+(?:Elementary|Middle|High)\s+School)\b/gi,
    'school'
  );
  addMatches(/\b(?:I go to|my school is|at)\s+([A-Za-z0-9-]+(?:\s+[A-Za-z0-9-]+){0,2}\s+School)\b/gi, 'school', 1);
  addMatches(/[가-힣0-9]+(?:초등학교|중학교|고등학교|초등|초교)/g, 'school');

  // 3. Phone numbers
  addMatches(/\b01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}\b/g, 'phone');
  addMatches(/\b0\d{1,2}[-\s.]\d{3,4}[-\s.]\d{4}\b/g, 'phone');
  addMatches(/\b\d{3}[-\s.]\d{3,4}[-\s.]\d{4}\b/g, 'phone');
  addMatches(/\b(?:my phone number is|phone number is|call me at)\s+([0-9\-\s]{5,18})/gi, 'phone', 1);
  addMatches(/(?:전화번호|휴대폰|연락처)\s*(?:는|은|:)?\s*[0-9\-\s]{5,18}/g, 'phone');

  // 4. Addresses & home locations
  addMatches(/\b(?:my address is|I live at|I live in)\s+([A-Za-z0-9가-힣,\-\s]{2,40}?)(?=[.!?\n]|$)/gi, 'address', 1);
  addMatches(/\b\d{1,5}\s+[A-Za-z0-9]+(?:\s+[A-Za-z0-9]+){0,2}\s+(?:Street|St|Road|Rd|Avenue|Ave|Apartment|Apt|Dong|Gu|Ro|Gil)\b/gi, 'address');
  addMatches(/\b[A-Za-z]{2,15}[-\s]?(?:dong|gu|ro|gil|apt|apartment)\b/gi, 'address');
  addMatches(/[가-힣0-9]+(?:시|구|동|로|길)\s*[가-힣0-9\-]*(?:아파트|빌라|동|호)?/g, 'address');

  // 5. Email addresses
  addMatches(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, 'email');

  // Deduplicate and merge overlapping ranges
  rawMatches.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: PrivacyMatch[] = [];
  for (const item of rawMatches) {
    const prev = merged[merged.length - 1];
    if (prev && item.start <= prev.end) {
      if (item.end > prev.end) {
        prev.end = item.end;
        prev.text = text.slice(prev.start, prev.end);
      }
    } else {
      merged.push({ ...item });
    }
  }
  return merged;
}

export function hasPrivacyIssues(text: string): boolean {
  return detectPrivacyIssues(text).length > 0;
}
