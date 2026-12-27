// Wind draws charcoal and sparks into a tall funnel. Two hot currents chase each other toward the lip and shed ash beyond it.
import { cel, implode, glint, ink } from '../../../spec/src/cels';
import { plume } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, streak, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 5 }, (_, i) =>
    at(
      [0, i * 0.339 - 0.611, 0],
      cel({
        id: 'turn_' + i,
        phase: 'loop',
        map: 'forge_scythe',
        frames: 24,
        cycles: 4,
        size: 1.27 + i * 0.298,
        lifetime: 3.48,
        rotation: i * 26,
        ground: true,
        order: i % 2,
      }),
    ),
  ).flat(),
  ...ring(14, (a, i) =>
    at(
      radial(a, 0.387, -0.52),
      cel({
        id: 'cinder_' + i,
        phase: 'loop',
        map: 'forge_rock',
        frames: 24,
        lifetime: 1.335,
        rotation: i * 34,
        velocity: radial(a + 1.23, 0.784, 1.341),
        size: 0.279 + (i % 3) * 0.087,
        sizeOverLifetime: glint,
        order: 2,
      }),
      i * 0.231,
    ),
  ),
  plume({
    id: 'ash',
    phase: 'loop',
    anchor: 'source',
    size: 1.18,
    lifetime: 1.259,
    rate: 6.431,
    up: 1.074,
    count: 0,
  }),
  part({
    id: 'grit',
    phase: 'loop',
    rate: 34,
    count: 0,
    lifetime: 0.874,
    shape: circle(0.469),
    velocity: [0, 1.407, 0],
    noise: drift(0.549),
    size: [0.081, 0.143],
    color: ink('#fbab37'),
    sizeOverLifetime: implode,
    render: streak(0.097, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'vortex/ash_column',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 3.48,
  phases: phases(['loop', 3.48]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
