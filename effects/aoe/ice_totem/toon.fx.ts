// Six ice seals snap into alignment, raise a faceted pillar and send an outward shock of frozen petals.
import { cel, pop, bloom, implode, out, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { flat, taper, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...ring(6, (a, i) =>
    at(
      radial(a, 1.08, 0.01),
      cel({
        id: 'seal_' + i,
        phase: 'telegraph',
        ground: true,
        map: 'rime_floe',
        rotation: i * 60,
        size: 0.96,
        lifetime: 1.59,
        sizeOverLifetime: pop,
      }),
      i * 0.09,
    ),
  ),
  cel({
    id: 'flower',
    phase: 'telegraph',
    ground: true,
    map: 'rime_dendrite',
    size: 2.1,
    lifetime: 2.1,
    sizeOverLifetime: bloom,
    order: 1,
  }),
  ...at(
    [0, 0.03, 0],
    part({
      id: 'pillar',
      phase: 'impact',
      lifetime: 1.33,
      size: 1.68,
      sizeOverLifetime: pop,
      color: white,
      render: taper(0.36, 0.22, 1, { file: 'textures/toon/rime_facets.png' }, 2, 6),
    }),
  ),
  ...at(
    [0, 1.97, 0.19],
    cel({
      id: 'crest',
      phase: 'impact',
      map: 'rime_flake',
      frames: 24,
      cycles: 2,
      size: 1.05,
      lifetime: 1.27,
      sizeOverLifetime: bloom,
      order: 3,
    }),
    0.17,
  ),
  ...ring(12, (a, i) =>
    at(
      radial(a, 0.19, 1.05),
      cel({
        id: 'burst_' + i,
        phase: 'dissipation',
        map: 'rime_chip',
        frames: 1,
        size: 0.44 + (i % 3) * 0.09,
        rotation: i * 30,
        lifetime: 0.68,
        velocity: radial(a, 2.01, 0.9 + (i % 4) * 0.28),
        gravity: 5.4,
        sizeOverLifetime: implode,
        order: 3,
      }),
    ),
  ),
  part({
    id: 'shock',
    phase: 'dissipation',
    size: 3.42,
    lifetime: 0.64,
    color: ink('#50bcff'),
    sizeOverLifetime: out,
    render: flat('ring_hard', 1),
  }),
];
export default defineEffect({
  id: 'aoe/ice_totem',
  style: 'toon',
  taxonomy: {
    role: 'aoe',
    attach: ['area', 'point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 70,
  duration: 2.39,
  phases: phases(['telegraph', 0.63], ['impact', 1.11], ['hold', 1.59], ['dissipation', 2.39]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
