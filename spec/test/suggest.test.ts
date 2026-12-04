import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { notFound, suggestIds } from '../src/index';

const vec = JSON.parse(readFileSync(new URL('../test-vectors/suggest.json', import.meta.url), 'utf8'));

describe('suggestIds', () => {
  for (const c of vec.cases)
    it(`${c.unknown} -> ${JSON.stringify(c.expect)}`, () => expect(suggestIds(c.unknown, vec[c.known])).toEqual(c.expect));
  it('returns at most 3', () => expect(suggestIds('aaaa', ['aaab', 'aaac', 'aaad', 'aaae']).length).toBe(3));
});

describe('notFound', () => {
  it('notFound text matches exactly', () => {
    expect(notFound('effect', 'projectil/orb', vec.effects)).toBe(
      'unknown effect "projectil/orb". Did you mean "projectile/orb"?\nSearch: npx tavlei-fx search "projectil/orb"',
    );
    expect(notFound('element', 'fyre', vec.elements)).toBe('unknown element "fyre". Did you mean "fire"?');
    expect(notFound('style', 'zzzz', ['toon', 'anime'])).toBe('unknown style "zzzz". Known: toon, anime');
  });
});
