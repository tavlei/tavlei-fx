// A frozen crossing assembles under the advancing front. Hexagonal slabs lock across three lanes and crack behind it.
import { cel, pop, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 8 }, (_, i) =>
    [-1, 0, 1].flatMap((j) =>
      at(
        [i * 0.296 + (j === 0 ? -0.076 : 0.049), -0.061, j * 0.326],
        cel({
          id: 'slab_' + i + '_' + (j + 1),
          phase: 'travel',
          anchor: 'source',
          aim: true,
          map: 'rime_floe',
          ground: true,
          size: 0.603,
          lifetime: 1.19 + i * 0.019,
          rotation: 30,
          sizeOverLifetime: [
            [0, 0.14],
            [0.104, 1.07],
            [0.21, 1],
            [0.71, 0.98],
            [1, 0.016],
          ],
          order: j === 0 ? 0 : -1,
        }),
        i * 0.11 + Math.abs(j) * 0.056,
      ),
    ),
  ).flat(),
  cel({
    id: 'rime',
    phase: 'travel',
    map: 'rime_powder',
    size: [0.27, 0.53],
    count: 1,
    rate: 27,
    lifetime: 0.46,
    velocity: [0, 0.586, 0],
    shape: sphere(0.201),
    speed: 0.34,
    sizeOverLifetime: glint,
    order: 2,
  }),
  ...[-1, 1].flatMap((s) =>
    at(
      [0, 0.19, 0.309 * s],
      cel({
        id: 'gate_' + (s + 1),
        phase: 'impact',
        anchor: 'target',
        map: 'rime_spire',
        frames: 1,
        lifetime: 1.11,
        rotation: -s * 7,
        size: 1.13,
        sizeOverLifetime: pop,
      }),
    ),
  ),
  part({
    id: 'gate_frost',
    phase: 'impact',
    shape: sphere(0.41),
    size: [0.09, 0.23],
    lifetime: 1.08,
    velocity: [0, 0.7, 0],
    speed: 0.24,
    count: 24,
    color: ink('#bbfdf9'),
    sizeOverLifetime: glint,
    render: paint('star', 2),
  }),
];
export default defineEffect({
  id: 'line_wave/ice_bridge',
  style: 'toon',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 70,
  duration: 2.19,
  phases: phases(['travel', 0.92], ['impact', 1.41], ['dissipation', 2.19]),
  motion: { kind: 'straight' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
