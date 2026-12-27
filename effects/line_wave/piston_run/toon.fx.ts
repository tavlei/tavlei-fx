// Twin rows of hydraulic pistons shoot up behind a moving pressure head and drop away into the trench one by one.
import { cel, pop, implode, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, streak, flat, taper, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 7 }, (_, i) =>
    [-1, 1].flatMap((s) => [
      ...at(
        [0.316 * i, -0.136, s * 0.263],
        part({
          id: 'ram_' + i + '_' + (s + 1),
          phase: 'travel',
          anchor: 'source',
          aim: true,
          lifetime: 0.959,
          size: 0.731 + (i % 2) * 0.218,
          color: white,
          rotation3d: [0, 45, 0],
          sizeOverLifetime: [
            [0, 0.06],
            [0.151, 1],
            [0.431, 0.94],
            [0.593, 0.451],
            [0.874, 0.368],
            [1, 0.039],
          ],
          render: taper(0.244, 0.247, 1, { file: 'textures/toon/coil_block.png' }, 1, 4),
        }),
        i * 0.154 + 0.046 * (s + 1),
      ),
      ...at(
        [0.316 * i, 0.029, s * 0.263],
        cel({
          id: 'foot_' + i + '_' + (s + 1),
          phase: 'travel',
          anchor: 'source',
          aim: true,
          map: 'coil_hazard',
          ground: true,
          frames: 1,
          size: 0.677,
          lifetime: 1.067,
          sizeOverLifetime: pop,
          order: 0,
        }),
        i * 0.154,
      ),
    ]),
  ).flat(),
  part({
    id: 'heat',
    phase: 'travel',
    rate: 46,
    lifetime: 0.59,
    shape: circle(0.334),
    speed: 0.778,
    velocity: [0, 1.062, 0],
    gravity: 1.464,
    size: [0.069, 0.169],
    sizeOverLifetime: implode,
    color: ink('#ffbc47'),
    render: streak(0.122, 3, 1, 'streak'),
  }),
  cel({
    id: 'distributor',
    phase: 'impact',
    map: 'coil_rotor',
    frames: 24,
    lifetime: 0.857,
    size: 0.938,
    sizeOverLifetime: pop,
    velocity: [0, 0.653, 0],
    order: 3,
  }),
];
export default defineEffect({
  id: 'line_wave/piston_run',
  style: 'toon',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.297,
  phases: phases(['travel', 1.139], ['impact', 1.532], ['dissipation', 2.297]),
  motion: { kind: 'straight' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
