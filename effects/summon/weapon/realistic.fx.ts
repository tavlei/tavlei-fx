// Five steel swords lift from a burst of dust and hover around the caster. A glint moves from one hilt to the next as the blades settle.
import { aperture } from '../../../spec/src/voltage';
import { skirt } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { prop, chaff } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  drift,
  gradient,
  fade,
  swell,
  glow,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const escort = ring(
  5,
  (a, i) => {
    const base = radial(a, 1.02, 0.057),
      y = 0.71 + 0.092 * (i % 3);
    return [
      ...at(
        base,
        part({
          id: 'guard_' + i,
          phase: 'impact',
          lifetime: 2.42 - i * 0.12,
          size: 0.768,
          rotation3d: [7 * Math.sin(a), i * 72 - 18, -16 * Math.cos(a)],
          velocity: [0, 1.37, 0],
          gravity: 1.17,
          color: gradient([0, '#7383a1', 0], [0.18, '#e0ecfd', 1], [0.76, '#cee2e9', 1], [1, '#8a97ab', 0]),
          render: prop('watch_blade'),
        }),
        i * 0.109,
      ),
      ...at(
        [base[0], y + 1.021, base[2]],
        aperture('glint_' + i, 'impact', 0, 0.91, 0.442, fade('#fcffff', '#cbac70')),
        i * 0.113 + 0.529,
      ),
      ...chaff('flick_' + i, base, i * 0.109),
    ];
  },
  0.043,
);
const emitters: Emitter[] = [
  part({
    id: 'floor',
    phase: 'telegraph',
    size: 2.91,
    lifetime: 1.34,
    color: swell('#b28249', '#ffe2b3'),
    render: flat(sprite('pressure_lip')),
  }),
  ...escort,
  front('push', 3.58, 0.81, fade('#d5b784', '#867358')),
  part({
    id: 'spark',
    phase: 'impact',
    count: 39,
    shape: circle(0.887),
    velocity: [0.02, 1.17, 0.04],
    speed: [0.034, 0.22],
    lifetime: [0.95, 1.61],
    noise: drift(0.131),
    size: [0.012, 0.037],
    color: swell('#fff4cd', '#ddb372'),
    render: glow(1.59, 2),
  }),
  skirt('dust', swell('#c8ab7d', '#88785f', 0.56), 0.673, 0.841, 1.04),
];
export default defineEffect({
  id: 'summon/weapon',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 3.39,
  phases: phases(['telegraph', 0.497], ['impact', 1.48], ['hold', 2.32], ['dissipation', 3.39]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    lightning: {
      floor: swell('#3e79bd', '#648dd7'),
      push: fade('#b5eeff', '#6d85d4'),
      spark: swell('#e1fbff', '#478beb'),
      ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['glint_' + i, fade('#d3fbff', '#4d81da')])),
    },
  }),
  emitters,
});
