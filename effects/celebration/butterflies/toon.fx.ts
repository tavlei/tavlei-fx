// A seed bursts into a fan of orange and pink butterflies. Each follows a different climbing arc through gold dust.
import { cel, bands, bloom, glint, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'jewel',
    phase: 'anticipation',
    anchor: 'target',
    map: 'grove_pod',
    frames: 24,
    size: 0.72,
    lifetime: 0.418,
    sizeOverLifetime: bloom,
  }),
  flash('split', 'impact', 1.33, 0.29, '#fff2aa'),
  ...Array.from({ length: 13 }, (_, i) => {
    const x = (i - 6) / 6;
    return cel({
      id: 'butterfly_' + i,
      phase: 'impact',
      map: 'grove_moth',
      frames: 24,
      size: 0.36 + (i % 4) * 0.109,
      lifetime: 1.33 + 0.11 * (i % 3),
      cycles: 4 + (i % 3),
      velocity: [x * 1.15, 1.11 + (1 - Math.abs(x)) * 0.42 + (i % 3) * 0.26, (i % 4) * 0.221 - 0.23],
      time: (i % 5) * 0.074,
      gravity: 1.14,
      noise: drift(0.25, 1.12),
      sizeOverLifetime: [
        [0, 0.03],
        [0.16, 1.05],
        [0.71, 0.91],
        [1, 0.035],
      ],
      rotation: -x * 24,
      order: (i % 3) + 1,
    });
  }),
  part({
    id: 'gold',
    phase: 'impact',
    count: 64,
    shape: sphere(0.17),
    speed: [0.42, 1.09],
    velocity: [0, 1.55, 0],
    gravity: 2.27,
    lifetime: [0.73, 1.25],
    size: [0.054, 0.194],
    color: bands([0, '#fffeb9'], [0.39, '#ffcc4d'], [0.74, '#ff7f51']),
    sizeOverLifetime: glint,
    render: paint('star', 0),
  }),
];
export default defineEffect({
  id: 'celebration/butterflies',
  style: 'toon',
  taxonomy: {
    role: 'celebration',
    attach: ['point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 69,
  duration: 2.16,
  phases: phases(['anticipation', 0.33], ['impact', 0.87], ['dissipation', 2.16]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
