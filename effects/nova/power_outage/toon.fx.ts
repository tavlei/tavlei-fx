// A set of lit panels blacks out in a spiral as an electromagnetic wave overloads the core and scatters its gears.
import { cel, bands, pop, bloom, implode, out } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { bounce, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...ring(9, (a, i) =>
    at(
      radial(a, 1.17, 0.046),
      cel({
        id: 'node_' + i,
        phase: 'anticipation',
        anchor: 'target',
        map: 'coil_plate',
        ground: true,
        frames: 1,
        lifetime: 1.47,
        size: 0.768,
        rotation: i * 40,
        color: bands([0, '#ffffff'], [0.357 + 0.034 * i, '#70d6ff'], [0.463 + 0.032 * i, '#403284']),
        sizeOverLifetime: pop,
      }),
      i * 0.033,
    ),
  ),
  cel({
    id: 'reactor',
    phase: 'anticipation',
    anchor: 'target',
    map: 'coil_gyro',
    frames: 24,
    size: 1.35,
    lifetime: 0.632,
    sizeOverLifetime: bloom,
    order: 3,
  }),
  part({
    id: 'emp',
    phase: 'impact',
    size: 3.28,
    lifetime: 0.811,
    bursts: [
      { time: 0, count: 1 },
      { time: 0.241, count: 1 },
    ],
    sizeOverLifetime: out,
    color: bands([0, '#befff8'], [0.32, '#33a6f8'], [0.768, '#6f43de']),
    render: flat('ring_hard', 2),
  }),
  ...ring(8, (a, i) => [
    cel({
      id: 'cog_' + i,
      phase: 'impact',
      map: 'coil_rotor',
      frames: 24,
      lifetime: 0.857 + (i % 3) * 0.178,
      size: 0.285 + (i % 2) * 0.139,
      velocity: radial(a, 1.177, 1.548 + (i % 4) * 0.38),
      gravity: 4.658,
      collision: bounce,
      sizeOverLifetime: implode,
      order: 4,
    }),
  ]),
  cel({
    id: 'shutdown',
    phase: 'linger',
    map: 'coil_phase',
    size: 1.076,
    lifetime: 1.055,
    velocity: [0, 0.676, 0],
    order: 2,
  }),
];
export default defineEffect({
  id: 'nova/power_outage',
  style: 'toon',
  taxonomy: {
    role: 'nova',
    attach: ['caster', 'point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.16,
  phases: phases(['anticipation', 0.58], ['impact', 0.928], ['linger', 1.39], ['dissipation', 2.16]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
