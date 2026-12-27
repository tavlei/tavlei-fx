// Two ribbons winding in opposite depth planes contract into a pearl between the hands. A loose spray escapes on stop.
import { thread, inks, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  stable,
  ring,
  colors,
} from '../../../spec/src/layers';
const current = swell('#71f9f4', '#2973ea'),
  foam = fade('#e9fffb', '#15d6fb');
const emitters: Emitter[] = [
  ...haze('spindriftFog', [0, 0, -0.138], 1.868, 1.78, { phase: 'loop', tint: '#1f465c' }),
  part({
    id: 'well',
    phase: 'intro',
    anchor: 'source',
    size: 2.61,
    lifetime: 0.636,
    rotation: 21,
    color: current,
    sizeOverLifetime: [
      [0, 0.97],
      [1, 0.317],
    ],
    render: glow(1.07, 2, sprite('scribe_crescent')),
  }),
  ...ring(3, (ang, k) => {
    const line = Array.from({ length: 22 }, (_, i) => {
      const u = i / 21,
        a = ang + u * 5.54,
        r = 1.36 * (1 - u) ** 0.81;
      return [
        stable(r * Math.cos(a)),
        stable(0.72 * r * Math.sin(a)),
        stable(0.473 * r * Math.sin(a + 0.82)),
      ] as Vec3;
    });
    return [
      ...inscription('vane_' + k, line, 0.136, 0.64, 0.858, current, {
        phase: 'loop',
        time: k * 0.059,
        texture: sprite('scribe_fiber'),
        taper: 0.59,
      }),
      ...[0, 4, 8, 12, 16].flatMap((i, j) =>
        thread('spindrift_' + k + '_' + j, line[i]!, line[i + 4]!, 0.035, 0.31, foam, {
          phase: 'loop',
          time: 0.091 * k + 0.194 * j,
          count: 9,
          spread: 0.142,
          stretch: 0.064,
          rise: 0.034,
        }),
      ),
      ...thread('pearl_' + k, line[2]!, [0, 0, 0], 0.114, 0.693, foam, {
        phase: 'loop',
        time: 0.322 + k * 0.258,
        tail: 0.34,
        stretch: 0.056,
        rise: 0.12,
      }),
    ];
  }),
  part({
    id: 'focus',
    phase: 'loop',
    size: 0.746,
    lifetime: 1.73,
    color: current,
    sizeOverLifetime: [
      [0, 0.41],
      [0.53, 0.88],
      [0.87, 1],
      [1, 0.52],
    ],
    render: glow(1.37, 3),
  }),
  part({
    id: 'caustic',
    phase: 'loop',
    size: 0.63,
    lifetime: 1.62,
    color: current,
    render: paint(sprite('scribe_globe'), 4, 1.6),
  }),
  part({
    id: 'spray',
    phase: 'outro',
    anchor: 'source',
    shape: sphere(0.132),
    count: 71,
    speed: [0.54, 2.81],
    velocity: [0.18, 0.363, 0],
    gravity: 4.57,
    lifetime: [0.221, 0.601],
    size: [0.019, 0.064],
    color: foam,
    render: streak(0.071, 4, 1.61),
  }),
];
export default defineEffect({
  id: 'cast/whirl',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.61,
  phases: phases(['intro', 0.31], ['loop', 1.91], ['outro', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    wind: inks(emitters, {
      well: swell('#dbfede', '#34b8b1'),
      vane: swell('#a3ffc9', '#46b28c'),
      spindrift: fade('#fffcfd', '#81d8b6'),
      pearl: fade('#fff7dd', '#3fa08c'),
      focus: swell('#dcffc4', '#2eb9ba'),
      caustic: fade('#e5fffe', '#5ae7b1'),
      spray: fade('#f3ffcf', '#319bbd'),
    }),
  }),
  emitters,
});
