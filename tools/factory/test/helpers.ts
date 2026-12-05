import type { CriticResult, Review, VariantKey } from '../src/records';

export const key: VariantKey = { id: 'projectile/fireball', style: 'toon' };

export function result(round: 1 | 2 | 3, scores: number[], over: Partial<CriticResult> = {}): CriticResult {
  const [readability, value_colour, timing_weight, layering_richness, style_fidelity, technical] = scores as [
    number, number, number, number, number, number,
  ];
  const mean = Math.round((scores.reduce((a, b) => a + b, 0) / 6) * 10) / 10;
  const pass = scores.every((s) => s >= 6) && readability >= 7 && technical >= 7 && mean >= 7;
  return {
    effect_id: key.id,
    style: key.style,
    round,
    scores: { readability, value_colour, timing_weight, layering_richness, style_fidelity, technical },
    mean,
    style_checks: [],
    light_bg_ok: true,
    verdict: pass ? 'pass' : 'revise',
    fixes: pass ? [] : [{ criterion: 'readability', layer: null, change: 'raise the core value (frame 3)' }],
    notes: 'frame 3 is muddy.',
    ...over,
  };
}

export const GOOD = [8, 8, 8, 8, 8, 8];
export const BAD = [5, 7, 7, 7, 7, 7]; // readability 5 -> revise

export function review(round: 1 | 2 | 3, critic: 'local' | 'opus', scores: number[], over: Partial<CriticResult> = {}): Review {
  return { v: 1, key, fxHash: 'abc', round, critic, model: 'm', at: '2026-12-05T00:00:00Z', result: result(round, scores, over) };
}
