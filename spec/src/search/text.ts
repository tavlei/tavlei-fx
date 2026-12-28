// Text normalisation, stemming and segmentation for phrase search. No external tokenizer.

const STOP_EN = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'and', 'my', 'its']);
const STOP_RU = new Set(['во', 'на', 'в', 'с', 'со', 'и', 'от', 'к', 'по', 'для', 'из', 'у', 'за']);

const RU_ENDINGS = [
  'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ами', 'ями',
  'ый', 'ий', 'ой', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ых', 'их', 'ым', 'им', 'ом', 'ем', 'ую', 'юю',
  'ов', 'ев', 'ей', 'ам', 'ям', 'ах', 'ях', 'ию', 'ия', 'ии',
  'а', 'я', 'у', 'ю', 'ы', 'и', 'е', 'о', 'ь', 'й',
].sort((a, b) => b.length - a.length);

/** NFKC (folds full-width), lower case, ё -> е, everything that is not a letter, mark or number becomes a space. */
export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, (m) => (/^[ー]+$/u.test(m) ? m : ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

const isCjk = (ch: string) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(ch);

export function stem(word: string): string {
  if (/^\p{Script=Cyrillic}+$/u.test(word)) {
    if (word.length < 4) return word;
    for (const e of RU_ENDINGS) if (word.length - e.length >= 3 && word.endsWith(e)) return word.slice(0, -e.length);
    return word;
  }
  if (/^[a-z]+$/.test(word) && word.length > 3) {
    // Keep the noun apart from the verb in "leave a trail".
    if (word === 'leaves') return 'leaf';
    if (word.endsWith('ies')) return word.slice(0, -3) + 'y';
    if (/(ss|us|is)$/.test(word)) return word;
    if (/(sh|ch|x|s|z)es$/.test(word)) return word.slice(0, -2);
    if (word.endsWith('s')) return word.slice(0, -1);
  }
  return word;
}

export type Seg = { kind: 'words'; tokens: string[] } | { kind: 'cjk'; text: string };

/** Splits a phrase into runs: Latin/Cyrillic stemmed word tokens (stop words dropped) and CJK text. */
export function segment(phrase: string): Seg[] {
  const out: Seg[] = [];
  let words: string[] = [];
  let cjk = '';
  let cur = '';
  const flushCur = () => {
    if (cur && !STOP_EN.has(cur) && !STOP_RU.has(cur)) words.push(stem(cur));
    cur = '';
  };
  const flushWords = () => {
    flushCur();
    if (words.length) out.push({ kind: 'words', tokens: words });
    words = [];
  };
  const flushCjk = () => {
    if (cjk) out.push({ kind: 'cjk', text: cjk });
    cjk = '';
  };
  for (const ch of normalize(phrase)) {
    if (isCjk(ch)) {
      flushWords();
      cjk += ch;
    } else if (ch === ' ') {
      flushCjk();
      flushCur();
    } else {
      flushCjk();
      cur += ch;
    }
  }
  flushCjk();
  flushWords();
  return out;
}

/** Term key as stored in the index: stemmed words joined by a space, or the bare CJK string. */
export function termKey(term: string): { kind: 'words' | 'cjk'; key: string } | null {
  const segs = segment(term);
  if (segs.length !== 1) {
    // mixed scripts: treat as one CJK string without spaces
    const flat = normalize(term).replace(/ /g, '');
    return flat && isCjk(flat[0]!) ? { kind: 'cjk', key: flat } : null;
  }
  const seg = segs[0]!;
  return seg.kind === 'cjk' ? { kind: 'cjk', key: seg.text } : { kind: 'words', key: seg.tokens.join(' ') };
}
