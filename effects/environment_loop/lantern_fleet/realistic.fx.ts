// Silk lanterns drift upward in pairs and curve into a scattered procession. Sparks from the lower hoops float in their wake.
import { stage, solidify } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, glow, phases, part, at, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...ring(9, (a, i) => {
    const p: Vec3 = [1.106 * Math.cos(a), -0.928, 0.573 * Math.sin(a)],
      t = (4 * i) / 9,
      s = 0.377 + 0.097 * (i % 3),
      v: Vec3 = [0.157 * Math.sin(a), 0.748, -0.061];
    const color = solidify('#fff4c6', 0.14, 0.82);
    return [
      ...stage('lantern_' + i, 'paper_light', p, t, 3.157, s, {
        phase: 'loop',
        spin: [0.026, i * 37, -9 * Math.sin(a)],
        velocity: v,
        hue: color,
        gain: 1.514,
      }),
      ...at(
        [p[0], p[1] + 0.171, p[2] + 0.162],
        part({
          id: 'bloom_' + i,
          phase: 'loop',
          size: 2.188 * s,
          lifetime: 3.157,
          color: swell('#ff8138', '#fa2f17', 0.684),
          velocity: v,
          render: glow(1.686, 2),
        }),
        t,
      ),
      ...shimmer('fire_' + i, 'loop', p, 0.19, 19, 1.123, 0.119, fade('#ffd988', '#ff4217'), t, 0.367),
    ];
  }),
  ...curtain(
    'dusk',
    [0, 0.24, -0.669],
    3.456,
    period,
    pulseTone('#461d3c', '#7a2840', 0.414, 0.588),
    'scribe_halo',
    { order: -3 },
  ),
];
export default defineEffect({
  id: 'environment_loop/lantern_fleet',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
