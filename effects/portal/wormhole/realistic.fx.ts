// A twisting throat opens in depth. Seven pressure rings recede toward a dark point as debris accelerates inward.
import { cycle16 } from '../../../spec/src/rupture';
import { thread, inks } from '../../../spec/src/channel';
import { cycling } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, glow, phases, part, at, ring, colors } from '../../../spec/src/layers';
const edge = fade('#a6f7ff', '#7e6ffc'),
  edge2 = swell('#9481fc', '#335bd7');
const emitters: Emitter[] = [
  part({
    id: 'well',
    phase: 'loop',
    lifetime: 2.024,
    size: 2.244,
    color: solid('#101021'),
    render: paint('soft_circle', -2),
  }),
  part({
    id: 'lens',
    phase: 'loop',
    size: 3.256,
    lifetime: 2.018,
    textureSheet: cycling(8),
    color: solid('#656bfc'),
    render: paint(sprite('gate_current'), 1, 1.428),
  }),
  part({
    id: 'echo',
    phase: 'loop',
    size: 2.741,
    rotation: 146,
    lifetime: 2.014,
    textureSheet: cycling(16, 6),
    color: edge2,
    render: glow(0.93, 2, sprite('gate_current')),
  }),
  ...ring(7, (a, i) =>
    at(
      [0, 0, 0.315],
      part({
        id: 'tunnel_' + i,
        phase: 'loop',
        rotation: 30 * i,
        size: 2.536,
        lifetime: 1.19,
        sizeOverLifetime: [
          [0, 1.13],
          [0.539, 0.657],
          [1, 0.093],
        ],
        velocity: [0.049, 0.036, -1.896],
        color: edge2,
        render: paint(sprite('pressure_lip'), 1, 1.36),
      }),
      i * 0.281,
    ),
  ),
  ...ring(13, (a, i) =>
    thread(
      'pull_' + i,
      [1.36 * Math.cos(a), 1.371 * Math.sin(a), 0.11],
      [0.093, 0.047, -1.821],
      0.037,
      0.87,
      edge,
      { phase: 'loop', time: i * 0.146, count: 6, spread: 0.122, stretch: 0.056, rise: 0.116, wander: 0.187 },
    ),
  ),
  part({
    id: 'collapse',
    phase: 'outro',
    anchor: 'source',
    size: 2.767,
    lifetime: 0.642,
    sizeOverLifetime: [
      [0, 0.711],
      [0.586, 0.282],
      [1, 0.039],
    ],
    color: edge,
    render: glow(1.483, 2, sprite('gate_current')),
    textureSheet: cycle16(),
  }),
];
export default defineEffect({
  id: 'portal/wormhole',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 82,
  duration: 2.779,
  phases: phases(['loop', 2], ['outro', 2.779]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: inks(emitters, {
      lens: solid('#63758f'),
      echo: swell('#dbd5fa', '#90b8cc'),
      tunnel: swell('#cec8e8', '#84899b'),
      pull: fade('#ecdfef', '#8893ad'),
      collapse: fade('#fff9ff', '#adc9f1'),
    }),
  }),
  emitters,
});
