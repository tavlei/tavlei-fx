// Three gilded swords sweep a low circle with their tips outward. Short, overlapping positions keep the grips on a fixed inner track and shed glints off the cutting edge.
import { cycle16 } from '../../../spec/src/rupture';
import { prop } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  drift,
  swell,
  solid,
  streak,
  flat,
  taper,
  phases,
  part,
  at,
  stable,
  radial,
  tau,
  ring,
  colors,
} from '../../../spec/src/layers';
const frames = 48,
  step = 2.4 / frames;
const blades = Array.from({ length: frames }, (_, i) =>
  ring(3, (angle, k) => {
    const a = angle + (tau * i) / frames,
      b = a + tau / frames;
    const r = 1.471,
      y = 0.077 + 0.08 * Math.sin(3 * a);
    const p = radial(a, r, y),
      next = radial(b, r, 0.077 + 0.08 * Math.sin(3 * b));
    const velocity: Vec3 = [
      stable((next[0] - p[0]) / step),
      stable((next[1] - p[1]) / step),
      stable((next[2] - p[2]) / step),
    ];
    return at(
      p,
      part({
        id: 'blade_' + i + '_' + k,
        phase: 'loop',
        size: 0.656,
        lifetime: 0.064,
        velocity,
        rotation3d: [0, stable((-a * 180) / Math.PI), 90],
        color: solid('#e1e4e6'),
        render: prop('watch_blade', 1, 1.21),
      }),
      stable(i * step),
    );
  }),
).flat();
const emitters: Emitter[] = [
  ...blades,
  part({
    id: 'wake',
    phase: 'loop',
    size: 3.67,
    lifetime: 2.4,
    color: solid('#9e9277', 0.6),
    render: flat(sprite('pressure_lip'), -1),
  }),
  part({
    id: 'air',
    phase: 'loop',
    lifetime: 2.4,
    size: 1,
    textureSheet: { cols: 64, rows: 1, frames: 63, mode: 'lifetime', cycles: 3 },
    color: solid('#c9c9c7', 0.66),
    render: taper(0.59, 1.373, 0.46, sprite('vortex_whirlwind_wisps_down'), -1, 42),
  }),
  part({
    id: 'mist',
    phase: 'loop',
    size: 2.77,
    lifetime: 2.4,
    textureSheet: cycle16(2),
    color: solid('#9d8878', 0.43),
    render: flat(sprite('shear_pan'), -3),
  }),
  part({
    id: 'trail',
    phase: 'loop',
    rate: 27,
    count: 0,
    lifetime: [0.25, 0.54],
    shape: circle(1.27),
    size: [0.014, 0.047],
    noise: drift(0.21),
    velocity: [0, 0.238, 0.06],
    speed: 0.372,
    color: swell('#fff2d1', '#afaa98'),
    render: streak(0.096, 2, 1.28),
  }),
];
export default defineEffect({
  id: 'vortex/blades',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    wind: {
      wake: solid('#62969d', 0.62),
      air: solid('#c0fbff', 0.68),
      mist: solid('#4a849d', 0.54),
      trail: solid('#689999', 0.43),
    },
  }),
  emitters,
  rigView: 'elevated',
});
