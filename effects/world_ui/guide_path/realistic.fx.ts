// Light travels along a bent path of dotted waypoints. Dots lift briefly as the light crosses them, then the destination pulses twice.
import { figure } from '../../../spec/src/summoning';
import { echoAt } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, solid, glow, flat, phases, part, at, stroke, colors } from '../../../spec/src/layers';
const period = 2.44;
const track: Vec3[] = Array.from({ length: 12 }, (_, i) => [
  -1.418 + 0.222 * i,
  -0.845,
  0.897 * Math.cos(0.364 * i - 0.447),
]);
const emitters: Emitter[] = [
  ...track.flatMap((p, i) => [
    ...at(
      p,
      part({
        id: 'node_' + i,
        phase: 'loop',
        lifetime: period,
        size: 0.22,
        color: solid('#9adde4'),
        render: flat('disc', 0, 1.118),
      }),
    ),
    ...at(
      [p[0], p[1] - 0.009, p[2]],
      part({
        id: 'under_' + i,
        phase: 'loop',
        lifetime: period,
        size: 0.472,
        color: solid('#1b525a', 0.884),
        render: flat('soft_circle', -2),
      }),
    ),
    ...at(
      p,
      part({
        id: 'mote_' + i,
        phase: 'loop',
        lifetime: 0.576,
        size: 0.342,
        velocity: [0, 1.163, 0],
        gravity: 3.937,
        color: swell('#ebffff', '#41fce3'),
        render: glow(1.519),
      }),
      0.128 * i,
    ),
    ...(i === track.length - 1
      ? []
      : stroke('link_' + i, 'loop', p, track[i + 1]!, 0.026, period, solid('#39b6b4', 0.763), {
          anchor: 'source',
          texture: 'disc',
          order: -1,
        })),
  ]),
  ...echoAt('answer', track.at(-1)!, 1.236, 0.682, fade('#ffff9e', '#4df2f4'), 'loop', 1.274),
  ...echoAt('destination', track.at(-1)!, 1.009, 0.791, fade('#ffffea', '#4cabed'), 'loop', 1.457),
  ...at(
    track.at(-1)!,
    part({
      id: 'gem',
      phase: 'loop',
      lifetime: period,
      size: 0.44,
      color: solid('#f7fff3'),
      velocity: [0, 0.308, 0],
      gravity: 0.616 / period,
      rotation3d: [0, 15, 0],
      render: figure('astrolith', 3, 1.172),
    }),
  ),
];
export default defineEffect({
  id: 'world_ui/guide_path',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.44,
  phases: phases(['loop', 2.44]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
