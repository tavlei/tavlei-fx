// A circular window looks into a snowy mountain pass. Cold gusts spill through the rim and turn into snow around the gate.
import { cel, glint, out } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, solid, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'pass', phase: 'loop', map: 'rime_globe', frames: 24, size: 2.684, lifetime: 3.84, order: 0 }),
  ...ring(12, (a, i) =>
    at(
      [stable(1.258 * Math.cos(a)), stable(1.258 * Math.sin(a)), 0.027],
      cel({
        id: 'rim_' + i,
        phase: 'loop',
        map: 'rime_chip',
        frames: 1,
        rotation: stable((a * 180) / Math.PI - 94),
        lifetime: 3.84,
        size: 0.194 + (i % 3 === 0 ? 0.214 : 0.073),
        order: 2,
      }),
    ),
  ),
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.856, -0.38, 0.172],
      cel({
        id: 'draft_' + (s + 1),
        phase: 'loop',
        map: 'rime_powder',
        rotation: -s * 21,
        size: 0.68,
        count: 4,
        velocity: [s * 0.332, -0.35, 0.31],
        noise: drift(0.27),
        lifetime: 1.446,
        sizeOverLifetime: out,
        order: 3,
      }),
      s === 1 ? 1.561 : 0.032,
    ),
  ),
  part({
    id: 'leak',
    phase: 'loop',
    count: 0,
    rate: 28,
    shape: sphere(0.952),
    velocity: [0.12, -0.66, 0.79],
    speed: 0.121,
    size: [0.052, 0.143],
    lifetime: 1.12,
    sizeOverLifetime: glint,
    color: solid('#f4ffff'),
    render: paint('disc', 4),
  }),
];
export default defineEffect({
  id: 'portal/snow_globe',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'game_changer', perf: 'pc' },
  seed: 70,
  duration: 3.84,
  phases: phases(['loop', 3.84]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
