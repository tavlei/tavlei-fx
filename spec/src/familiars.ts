// A companion and its moving part share a root and a material.
// The pivot follows the growth of the root even during the first three ticks.
import type { Emitter, Vec3 } from './fxir';
import type { familiars } from './summoning';
import { arrivalSize, companion, calling, plumeFan } from './bestiary';
import { fade } from './layers';
type Id = keyof typeof familiars;
type Name = Exclude<Id extends `sprite_${infer N}` ? N : never, `${string}_joint`>;
type Action = 'hop' | 'drift' | 'pounce' | 'bob' | 'scurry' | 'rise';
export function familiar(
  key: Name,
  size: number,
  move: Action,
  lift: number,
  pivot: Vec3,
  rotate: (a: number, u: number) => Vec3,
  ink: string,
  edge: string,
  wait: number,
): Emitter[] {
  if (!(size > 0 && size < 1.85 && lift >= 0 && lift <= 1.2 && pivot.every(Number.isFinite)))
    throw Error('Invalid familiar');
  const { sin: S, cos: C } = Math;
  const pos = (u: number, a: number): Vec3 => {
    switch (move) {
      case 'hop':
        return [0.23 * S(a), 0.035 + lift * Math.abs(S(a)), u * 0.993 - 0.411];
      case 'drift':
        return [0.473 * C(a + 0.439), 0.23 + lift * (0.834 + 0.281 * S(2 * a)), 0.274 * S(a)];
      case 'pounce':
        return [0.347 * C(a), 0.052 + lift * Math.max(0, -C(a)), u * 1.12 - 0.61];
      case 'bob':
        return [0.137 * S(a), 0.25 + lift * (0.492 + 0.384 * C(3 * a)), 0.23 * C(a)];
      case 'scurry':
        return [1.045 * u - 0.512, 0.03 + lift * Math.abs(S(a * 3)), 0.211 * C(a)];
      case 'rise':
        return [0.113 * C(2 * a), 0.015 + lift * (1 - C(a * 0.5)) * 0.5, -0.243 + 0.357 * u];
    }
  };
  return [
    ...calling(ink, edge, 'scribe_circle', 2.783, wait),
    ...companion('animal', ('sprite_' + key) as Id, (u, a) => ({ p: pos(u, a), rot: [0, 0, 0], size }), {
      gain: 1.238,
    }),
    ...companion(
      'joint',
      ('sprite_' + key + '_joint') as Id,
      (u, a) => {
        const origin = pos(u, a);
        const p = origin.map((x, k) => x + size * arrivalSize(u) * pivot[k]!) as Vec3;
        return { p, rot: rotate(a, u), size };
      },
      { gain: 1.238 },
    ),
    ...plumeFan(9, fade(edge, ink), wait),
  ];
}
