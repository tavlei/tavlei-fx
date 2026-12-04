import { normalize } from './search/text';

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length]!;
}

/**
 * "Did you mean" ids (stage 0 rule): max edit distance 1 for names up to 4 letters, 2 up to 8, else 3. A bare variant
 * (`orb`) may stand for `projectile/orb` at one extra edit. At most 3 results, nearest first, then alphabetical.
 */
export function suggestIds(unknown: string, known: readonly string[]): string[] {
  const bad = normalize(unknown).replace(/ /g, '_');
  if (!bad) return [];
  const max = bad.length <= 4 ? 1 : bad.length <= 8 ? 2 : 3;
  return known
    .map((v) => {
      let d = levenshtein(bad, v);
      if (!bad.includes('/') && v.includes('/')) d = Math.min(d, levenshtein(bad, v.split('/')[1]!) + 1);
      return { v, d };
    })
    .filter((x) => x.d <= max)
    .sort((a, b) => a.d - b.d || (a.v < b.v ? -1 : 1))
    .slice(0, 3)
    .map((x) => x.v);
}

/** The one error text agents see for a wrong effect, element or style name (the same string in TS and C#). */
export function notFound(kind: 'effect' | 'element' | 'style', got: string, known: readonly string[]): string {
  const s = suggestIds(got, known);
  const first = `unknown ${kind} "${got}". ` + (s.length ? `Did you mean ${s.map((x) => `"${x}"`).join(' | ')}?` : `Known: ${known.join(', ')}`);
  return kind === 'effect' ? `${first}\nSearch: npx tavlei-fx search "${got}"` : first;
}

/** Default style order: these first, in this order; every other style after them, alphabetically. */
export const STYLE_ORDER: readonly string[] = ['toon', 'realistic'];

/** The style an effect plays when none is asked for: the first of `STYLE_ORDER`, else the alphabetically first. */
export function defaultStyle(styles: readonly string[]): string | undefined {
  for (const s of STYLE_ORDER) if (styles.includes(s)) return s;
  return [...styles].sort()[0];
}
