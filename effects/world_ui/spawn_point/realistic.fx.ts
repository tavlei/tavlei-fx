// Twelve brass mounts hold a lavender summoning platform. Thin rays of cold light stream up through its rotating clusters of stars.
import { nib } from '../../../spec/src/channel';
import { stage } from '../../../spec/src/summoning';
import { mantle } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { decal } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  swell,
  solid,
  glow,
  streak,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 2.798;
const emitters: Emitter[] = [
  ...stage('plate', 'waystone', [0, -0.986, 0], 0, period, 1.244, {
    phase: 'loop',
    spin: [0, -14, 0],
    hue: solid('#efdeff'),
    gain: 0.968,
  }),
  ...at(
    [0, -0.707, 0],
    decal('pattern', 'loop', 'scribe_circle', 1.981, period, pulseTone('#3f2c69', '#a688ff', 0.811, 0.941), 2),
  ),
  ...at(
    [0, -0.949, 0],
    decal('border', 'loop', 'sign_range', 3.257, period, pulseTone('#6b4cc5', '#b4aeff', 0.681, 0.939), -1),
  ),
  ...ring(8, (a, i) => [
    ...at(
      radial(a, 0.935, -0.669),
      part({
        id: 'ray_' + i,
        phase: 'loop',
        lifetime: 1.021,
        velocity: [0, 1.594, 0],
        size: 0.091,
        count: 5,
        shape: sphere(0.124),
        color: swell('#a0e4ff', '#a270fc', 0.871),
        render: { ...streak(0.192, 3, 1.486), blend: 'additive' },
      }),
      (i * period) / 8,
    ),
    ...nib('stars_' + i, radial(a, 0.91, -0.581), 0.578, 0.781, swell('#fcffff', '#6badf7'), {
      phase: 'loop',
      time: (i * period) / 8,
      texture: sprite('spring_glint'),
    }),
  ]),
  ...mantle('motes', 27, 1.051, 0.098, 0.622, [0, 0.534, 0], swell('#fdedff', '#b0a6ff'), glow(1.528, 4), {
    curl: 0.164,
  }),
];
export default defineEffect({
  id: 'world_ui/spawn_point',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.798,
  phases: phases(['loop', 2.798]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
