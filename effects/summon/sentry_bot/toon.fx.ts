// A pad unseals and a scout drone unfolds inside a bright column. Twin rotors spool up before it banks away.
import { cel, pop, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, paint, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'pad',
    phase: 'anticipation',
    anchor: 'target',
    map: 'coil_hatch',
    frames: 24,
    size: 2.826,
    lifetime: 1.936,
    ground: true,
    order: -2,
    sizeOverLifetime: pop,
  }),
  ...[-1, 1].flatMap((s) =>
    stroke(
      'limiter_' + (s + 1),
      'impact',
      [0.61 * s, 0, 0.075],
      [0.61 * s, 1.68, 0.075],
      0.108,
      0.793,
      ink('#28daca'),
      { order: 0, texture: 'disc' },
    ),
  ),
  ...at(
    [0, 0.147, 0],
    cel({
      id: 'sentry',
      phase: 'impact',
      map: 'coil_probe',
      frames: 24,
      lifetime: 1.112,
      size: 1.57,
      cycles: 2,
      velocity: [0, 1.38, 0],
      gravity: 0.669,
      sizeOverLifetime: [
        [0, 0.27],
        [0.13, 1.04],
        [0.64, 0.927],
        [1, 1],
      ],
      order: 2,
    }),
  ),
  ...at(
    [0, 1.271, 0],
    cel({
      id: 'fly',
      phase: 'dissipation',
      map: 'coil_probe',
      frames: 24,
      lifetime: 0.654,
      size: 1.57,
      rotation: -14,
      velocity: [2.14, 1.41, -0.11],
      sizeOverLifetime: implode,
      order: 2,
    }),
  ),
  part({
    id: 'lift',
    phase: 'impact',
    rate: 22,
    count: 6,
    shape: circle(0.572),
    velocity: [0, 1.13, 0],
    size: [0.065, 0.129],
    lifetime: 0.74,
    noise: drift(0.29),
    color: ink('#e7cd5b'),
    sizeOverLifetime: glint,
    render: paint('disc', 1),
  }),
];
export default defineEffect({
  id: 'summon/sentry_bot',
  style: 'toon',
  taxonomy: {
    role: 'summon',
    attach: ['point', 'area'],
    lifecycle: 'one_shot',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.44,
  phases: phases(['anticipation', 0.62], ['impact', 1.17], ['linger', 1.72], ['dissipation', 2.44]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
