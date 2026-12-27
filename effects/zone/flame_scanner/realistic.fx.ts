// A furnace head sweeps a moving tongue of fire over a half circle. Embers break away from the plume as it changes direction.
import { clockwork, plot } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  gradient,
  fade,
  glow,
  streak,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#ff5d18'),

  ...plot('ratchet', period, 1.763, 0.841, 0),
  ...clockwork('head', 'fire_nozzle', period, 45, (_, a) => ({
    p: [0, -0.69, 0],
    spin: [0, 81 * Math.sin(a), 0],
  })),
  ...ring(36, (a, i) => {
    const angle = 1.414 * Math.sin(a),
      p: Vec3 = [0.447 * Math.sin(angle), -0.336, 0.453 * Math.cos(angle)];
    const v: Vec3 = [1.916 * Math.sin(angle), 0.411, 1.916 * Math.cos(angle)];
    return [
      ...at(
        p,
        part({
          id: 'blaze_' + i,
          phase: 'loop',
          count: 6,
          size: [0.221, 0.512],
          speed: [0.121, 0.276],
          velocity: v,
          lifetime: [0.399, 0.621],
          shape: sphere(0.084),
          color: gradient([0, '#ffff9b', 1], [0.32, '#ff9912', 1], [0.783, '#f23209', 0.87], [1, '#911312', 0]),
          noise: drift(0.172),
          render: glow(1.716, 3),
        }),
        (i * period) / 36,
      ),
      ...at(
        p,
        part({
          id: 'sparks_' + i,
          phase: 'loop',
          count: 4,
          size: [0.034, 0.087],
          velocity: v,
          lifetime: [0.431, 0.672],
          speed: [0.311, 0.65],
          gravity: 0.742,
          shape: sphere(0.134),
          color: fade('#fff396', '#ff2607'),
          render: streak(0.074, 4, 1.581),
        }),
        (i * period) / 36,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'zone/flame_scanner',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
