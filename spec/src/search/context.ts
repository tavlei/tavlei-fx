import { normalize } from './text';

/** Two sets of clues about one effect, e.g. an object and an action.
 * A single clue does not change ordinary role or element searches. */
export type Context = {
  variant: string;
  element?: string;
  weight: number;
  groups: [string[], string[]];
};

const cjk = /[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u;
function clue(raw: unknown): string {
  if (typeof raw !== 'string') throw Error('Expected a search clue');
  const t = normalize(raw);
  if (!t || (raw.includes('*') && !/^[\p{Script=Latin}\p{Script=Cyrillic}]{3,}\*$/u.test(raw)))
    throw Error('Invalid search clue ' + raw);
  // A space denotes a word boundary. CJK clues can occur inside a run.
  return cjk.test(t) ? t : ' ' + t + (raw.endsWith('*') ? '' : ' ');
}

export function readContexts(alias: Record<string, unknown>, weight: number): Context[] {
  if (!alias.context) return [];
  const { variant, element } = alias;
  if (typeof variant !== 'string' || (element !== undefined && typeof element !== 'string'))
    throw Error('Search context needs an effect ID and optional element');
  return Object.values(alias.context).map((groups) => {
    if (!Array.isArray(groups) || groups.length !== 2 || !groups.every((g) => Array.isArray(g) && g.length))
      throw Error('Expected two groups of search clues for ' + variant);
    return { variant, element, weight, groups: [groups[0].map(clue), groups[1].map(clue)] };
  });
}

function near({ text: sentence, span }: Sentence, [a, b]: Context['groups']): boolean {
  // Do not combine an object with a verb several instructions away.
  for (const key of a) {
    for (let i = sentence.indexOf(key); i !== -1; i = sentence.indexOf(key, i + 1)) {
      // Allow the second clue on either side, sharing only a word boundary.
      const j = i + key.length;
      const before = sentence.slice(Math.max(0, i - span), i + Number(key.startsWith(' ')));
      const after = sentence.slice(j - Number(key.endsWith(' ')), j + span);
      if (b.some((s) => before.includes(s) || after.includes(s))) return true;
    }
  }
  return false;
}

type Sentence = { text: string; span: number };

export function matchContexts(contexts: Context[], phrase: string) {
  if (!contexts.length) return [];
  const sentences = phrase
    .split(/[.!?;。！？；\n]/u)
    .map(normalize)
    .filter(Boolean)
    .map((s) => ({ text: ' ' + s + ' ', span: cjk.test(s) ? 16 : 56 }));
  return contexts.filter(({ groups }) => sentences.some((s) => near(s, groups)));
}
