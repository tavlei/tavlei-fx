// A small survey drone rotates in a volume of laser light. The projector loses horizontal sync, briefly doubling the outer rotors.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  drift,
  gradient,
  fade,
  swell,
  solid,
  paint,
  glow,
  flat,
  taper,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const screens = { cols: 4, rows: 4, mode: 'lifetime' as const };
const emitters: Emitter[] = [
  ...at(
    [0, -0.66, 0],
    part({
      id: 'hardware',
      phase: 'loop',
      lifetime: 2.4,
      size: 1,
      color: solid('#526879'),
      render: taper(0.39, 0.33, 0.17, { file: 'textures/toon/solid.png' }, -2, 32),
    }),
  ),
  ...at(
    [0, -0.54, 0],
    part({
      id: 'iris',
      phase: 'loop',
      lifetime: 2.4,
      size: 0.77,
      color: solid('#9cefff', 0.91),
      render: flat('disc', 0, 1.3),
    }),
  ),
  ...at(
    [0, -0.139, 0],
    part({
      id: 'feed',
      phase: 'loop',
      lifetime: 2.4,
      size: 1,
      color: solid('#1c559d', 0.69),
      render: { ...taper(0.17, 0.74, 0.79, { file: 'textures/toon/solid.png' }, -1, 42), material: 'film' },
    }),
  ),
  ...at(
    [0, 0.34, 0],
    part({
      id: 'model',
      phase: 'loop',
      lifetime: 2.4,
      size: 2.12,
      textureSheet: screens,
      color: gradient(
        [0, '#7fcfff', 1],
        [0.28, '#b7ecff', 1],
        [0.31, '#3b81c4', 0.72],
        [0.33, '#8debff', 1],
        [0.76, '#68beff', 1],
        [0.78, '#426f9a', 0.88],
        [0.82, '#bbfaff', 1],
        [1, '#7fcfff', 1],
      ),
      render: paint(sprite('optic_beacon'), 2, 1.23),
    }),
  ),
  ...at(
    [-0.097, 0.37, 0.01],
    part({
      id: 'ghost',
      phase: 'loop',
      lifetime: 0.2,
      size: 2.14,
      textureSheet: { ...screens, mode: 'fps', fps: 6.667, startFrame: 5 },
      color: fade('#ce53ff', '#5a69ee', 0.68),
      render: paint(sprite('optic_beacon'), 1, 1.44),
    }),
    0.684,
  ),
  ...at(
    [0, -0.34, 0.08],
    part({
      id: 'read',
      phase: 'loop',
      size: 1.85,
      lifetime: 1.71,
      velocity: [0, 0.77, 0],
      color: swell('#b4f4ff', '#5496d8'),
      render: paint(sprite('optic_sweep'), 3, 1.14),
    }),
    0.31,
  ),
  ...at(
    [0, -0.47, 0],
    part({
      id: 'grain',
      phase: 'loop',
      count: 42,
      lifetime: [0.57, 1.28],
      shape: circle(0.17),
      velocity: [0, 0.83, 0],
      speed: 0.3,
      noise: drift(0.12),
      size: [0.009, 0.028],
      color: swell('#e0fcff', '#5896e4'),
      render: glow(1.24),
    }),
    0.34,
  ),
];
export default defineEffect({
  id: 'environment_loop/hologram',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 75,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: {
      model: solid('#93b4c8'),
      feed: solid('#3d657b', 0.79),
      ghost: fade('#cccccc'),
      read: swell('#fff9ee'),
      hardware: solid('#938478'),
    },
  }),
  emitters,
  materials: {
    film: {
      nodes: [
        { node: 'distortion', strength: 0.09, scale: 2.6, scroll: [0, -0.36] },
        { node: 'fresnel', power: 1.51, bias: 0.58 },
      ],
    },
  },
});
