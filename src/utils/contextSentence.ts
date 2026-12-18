import type { WordEntry } from '../types/atlas';

export interface BlankedSentenceParts {
  matched: boolean;
  before: string;
  matchedToken: string;
  after: string;
  fullText: string;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 将例句中的目标词（兼容大小写与常见词形变化）替换为挖空片段。
 * 若句子中未能精确匹配（例如不规则变形），则标记 matched: false，供界面回退中文提示。
 */
export function buildBlankedSentence(word: WordEntry): BlankedSentenceParts {
  const fullText = (word.example || '').trim();
  if (!fullText) {
    return {
      matched: false,
      before: '',
      matchedToken: word.word,
      after: '',
      fullText: '',
    };
  }

  const base = word.word.trim();
  const stem = base.endsWith('e') || base.endsWith('y') ? base.slice(0, -1) : base;
  const regex = new RegExp(
    `\\b(${escapeRegExp(base)}(?:s|es|ed|d|ing|er|est)?|${escapeRegExp(stem)}(?:ies|ied|ing|ed|es))\\b`,
    'i',
  );

  const match = regex.exec(fullText);
  if (!match || match.index === undefined) {
    return {
      matched: false,
      before: '',
      matchedToken: base,
      after: '',
      fullText,
    };
  }

  const start = match.index;
  const token = match[0];
  return {
    matched: true,
    before: fullText.slice(0, start),
    matchedToken: token,
    after: fullText.slice(start + token.length),
    fullText,
  };
}
