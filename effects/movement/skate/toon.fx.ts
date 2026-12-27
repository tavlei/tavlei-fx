// Parallel skate edges cut two thin grooves, cross the tips and kick out a curling spray at the end of the slide.
import { cel, implode, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, flat, phases, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) => [
    ...stroke(
      'cut_' + (s + 1),
      'impact',
      [-1.308, 0, s * 0.31],
      [0.596, 0, s * 0.126],
      0.114,
      1.19,
      ink('#398acc'),
      { texture: 'disc' },
    ),
    ...stroke(
      'cross_' + (s + 1),
      'impact',
      [0.536, 0, s * 0.126],
      [1.06, 0.003, -s * 0.25],
      0.086,
      0.875,
      ink('#77ccfb'),
      { time: 0.369, texture: 'disc' },
    ),
    ...at(
      [0.91, 0.038, s * 0.144],
      cel({
        id: 'kick_' + (s + 1),
        phase: 'linger',
        map: 'rime_chip',
        frames: 1,
        count: 18,
        rotation: [-168, 161],
        shape: sphere(0.129),
        size: [0.124, 0.245],
        lifetime: [0.407, 0.734],
        speed: [0.713, 1.18],
        velocity: [-1.537, 1.28, s * 0.73],
        gravity: 3.46,
        sizeOverLifetime: implode,
        order: 3,
      }),
    ),
  ]),
  ...Array.from({ length: 8 }, (_, i) =>
    at(
      [i * 0.282 - 1.17, 0.055, 0.07],
      cel({
        id: 'white_' + i,
        phase: 'impact',
        map: 'rime_powder',
        size: 0.635,
        lifetime: 0.542,
        order: 1,
        velocity: [-0.449, 0.27, 0],
        sizeOverLifetime: out,
      }),
      i * 0.073,
    ),
  ).flat(),
];
export default defineEffect({
  id: 'movement/skate',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 70,
  duration: 1.49,
  phases: phases(['impact', 0.63], ['linger', 0.936], ['dissipation', 1.49]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
