// A sun-bright shaft narrows onto one contact point. Three forked discharges rake the ground as a scorched ring rolls out from the strike.
import { streamers, filings, aperture } from '../../../spec/src/voltage';
import { stamp, plume } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, flat, phases, part, stroke, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'signal',
    phase: 'telegraph',
    size: 2.43,
    lifetime: 0.73,
    sizeOverLifetime: [
      [0, 1],
      [0.65, 0.66],
      [1, 0.12],
    ],
    color: swell('#ff7124', '#ffcd67'),
    render: flat(sprite('pressure_lip'), -1, 1.32),
  }),
  ...stroke('pillar', 'impact', [0, 0.052, 0], [0.09, 2.56, 0], 0.693, 0.473, fade('#ff7f21', '#c5310a'), {
    intensity: 1.46,
    texture: sprite('pressure_core'),
  }),
  ...stroke('shaft', 'impact', [0, 0.053, 0.038], [0.09, 2.56, 0.038], 0.172, 0.551, fade('#fff8d5', '#ffc25d'), {
    intensity: 1.59,
    order: 2,
  }),
  ...ring(3, (a, i) =>
    streamers(
      'fork_' + i,
      'impact',
      radial(a, 0.153, 1.95),
      radial(a, 0.67, 0.016),
      0.018 * i,
      0.504,
      0.342,
      'target',
      i,
    ),
  ),
  aperture('spark', 'impact', 0, 2.64, 0.379, fade('#fffbd7', '#ff932e')),
  stamp('fracture', 'ground_crack_a', 2.78, fade('#92512c', '#46241e'), 2.18),
  stamp('burn', 'zone_mine_scorch', 1.87, fade('#6d341a', '#402a27'), 2.14, 0.09, -2),
  front('pulse', 3.53, 0.851, fade('#ffb657', '#de4513'), 0.078),
  plume('dust', 'smoke_wisp', swell('#d2a070', '#8b7e7b'), 2.19, 1.92, 0.24, [0.2, 0.39, 0.07]),
  filings('shards', 'impact', 47, 1.62, [0.134, 2.03, 0.067], 1.03),
];
export default defineEffect({
  id: 'sky_strike/smite',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 2.87,
  phases: phases(['telegraph', 0.583], ['impact', 1.34], ['linger', 1.91], ['dissipation', 2.87]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: {
      signal: fade('#8492ef', '#548ef6'),
      shaft: fade('#f3fcff', '#5994ec'),
      pillar: fade('#99beff', '#4258be'),
      pulse: fade('#a9fcff', '#485dc4'),
      dust: swell('#839cc4', '#69788d'),
      spark: fade('#d1e1ff', '#4365d3'),
    },
  }),
  emitters,
  lights: [
    {
      id: 'flash',
      phase: 'impact',
      anchor: 'target',
      color: 'element',
      range: 2.18,
      intensity: [
        [0, 3.4],
        [0.31, 1.36],
        [1, 0.052],
      ],
    },
  ],
});
