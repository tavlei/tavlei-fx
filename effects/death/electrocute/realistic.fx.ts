// A descending double arc cages a silhouette for half a second. The final discharge kicks copper sparks off the ground and leaves a crooked smoke trail.
import { streamers, filings, ozone, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  clip,
  sheet,
  drift,
  fade,
  swell,
  paint,
  glow,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const faults = Array.from({ length: 7 }, (_, i) => {
  const time = 0.083 * i,
    z = 0.21 * Math.sin(i * 2.7),
    side = i % 2 === 0 ? -1 : 1;
  return [
    ...streamers(
      'spine_' + i,
      'anticipation',
      [0.11 * side, 1.84 - i * 0.06, z],
      [-0.32 * side, 0.22 + i * 0.067, -z],
      time,
      0.85,
      0.155,
      'target',
      i,
    ),
    ...streamers(
      'elbow_' + i,
      'anticipation',
      [0, 1.38 - i * 0.09, z],
      [side * (i % 3 === 0 ? 0.77 : 0.59), 0.9 + i * 0.076, 0.27],
      time + 0.027,
      0.37,
      0.12,
      'target',
      i + 1,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  ...faults,
  ...at(
    [0, 1.13, 0],
    part({
      id: 'crawl',
      phase: 'anticipation',
      anchor: 'target',
      lifetime: 0.77,
      size: 2.17,
      color: swell('#ffffff', '#cddfff'),
      textureSheet: sheet,
      render: paint(clip('electric_arc_a_s704'), 0, 1.3),
    }),
  ),
  ...at(
    [0, 0.91, 0],
    part({
      id: 'final',
      phase: 'impact',
      lifetime: 0.67,
      size: 2.14,
      color: fade('#ffffff', '#899edf'),
      textureSheet: sheet,
      render: paint(clip('lightning_impact_s62'), 1, 1.23),
    }),
  ),
  ...at([0, 1.24, 0.05], aperture('lens', 'impact', 0, 2.22, 0.31, fade('#d7fcff', '#467fc0'))),
  ...at([0.03, 0.91, 0], filings('metal', 'impact', 34, 1.57, [0, 1.28, 0], 0.85)),
  ...at([0.09, 0.61, 0], ozone('ozone', 'impact'), 0.07),
  part({
    id: 'carbon',
    phase: 'impact',
    lifetime: 2.1,
    size: 1.44,
    color: fade('#201c1b', '#271a1b', 0.83),
    render: flat(sprite('zone_mine_scorch'), -4),
  }),
  part({
    id: 'embers',
    phase: 'linger',
    count: 12,
    lifetime: [0.53, 1.37],
    shape: circle(0.24),
    size: [0.014, 0.038],
    speed: [0.09, 0.33],
    velocity: [0.09, 0.93, 0.04],
    noise: drift(0.23),
    color: swell('#fff7e5', '#fe793b'),
    render: glow(1.51),
  }),
];
export default defineEffect({
  id: 'death/electrocute',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 75,
  duration: 2.95,
  phases: phases(['anticipation', 0.66], ['impact', 0.93], ['linger', 1.94], ['dissipation', 2.95]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  lights: [
    {
      id: 'shock',
      anchor: 'target',
      phase: 'impact',
      color: '#a2d0ff',
      range: 2.25,
      intensity: [
        [0, 4.8],
        [0.42, 0.9],
        [0.58, 2.33],
        [1, 0],
      ],
    },
  ],
});
