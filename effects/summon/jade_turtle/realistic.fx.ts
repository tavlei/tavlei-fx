// A turtle surfaces through a pair of breaking ripples, tilts to show its jade scales and vanishes under a curtain of bubbles.
import { companion, calling, shore, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, sprite, fade, swell, paint, phases, part, at, colors } from '../../../spec/src/layers';
const ink = '#1686cc',
  fire = '#7cffff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_current', 2.813, 0.524),

  ...plumeFan(14, light, 0.524, 0.979),
  ...companion('turtle', 'sea_turtle', (t, a) => ({
    p: [0.146 * Math.cos(a), 0.181 + 0.831 * Math.sin(a * 0.51), -0.279 + 0.551 * t],
    rot: [22 + 15 * Math.cos(a), -36 + 54 * t, 11 * Math.sin(a)],
    size: 1.063,
  })),
  ...shore('surface', [0, 0.091, 0], light, 0.071),
  ...shore('dive', [0.063, 0.117, 0.15], light, 1.031),
  ...at(
    [0, 0.204, 0.037],
    part({
      id: 'bubbles',
      phase: 'release',
      count: 36,
      shape: circle(0.842),
      velocity: [0, 0.989, 0.063],
      speed: [0.049, 0.174],
      size: [0.089, 0.218],
      lifetime: [0.856, 1.672],
      color: swell('#d2fdff', '#37c5ea'),
      render: paint(sprite('spring_sheen'), 3, 1.318),
    }),
    0.031,
  ),
];
export default defineEffect({
  id: 'summon/jade_turtle',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.45,
  phases: phases(['anticipation', 0.524], ['release', 1.907], ['dissipation', 2.45]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
