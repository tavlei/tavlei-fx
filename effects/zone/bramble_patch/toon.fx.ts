// A living hedge of barbed vines sways above a ring of moss. Berries ripen in a rolling wave and shed toxic pollen.
import { cel, bands, bloom, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  drift,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'roots',
    phase: 'loop',
    lifetime: 2.4,
    size: 3.18,
    color: solid('#145644', 0.82),
    render: flat('disc', -3),
  }),
  part({
    id: 'brim',
    phase: 'loop',
    lifetime: 2.4,
    size: 3.22,
    color: bands([0, '#73af4a'], [0.43, '#a4d259'], [0.8, '#73af4a']),
    render: flat('ring_hard', -2),
  }),
  ...ring(12, (a, i) =>
    at(
      radial(a, 1.188, 0.38),
      cel({
        id: 'vine_' + i,
        phase: 'loop',
        map: 'grove_briar',
        frames: 24,
        size: 0.89 + 0.19 * (i % 3),
        lifetime: 2.4,
        rotation: stable(Math.cos(a) * -23),
        order: 1,
      }),
    ),
  ),
  ...ring(12, (a, i) =>
    at(
      radial(a, 1.188, 0.59),
      part({
        id: 'berry_' + i,
        phase: 'loop',
        lifetime: 1.72,
        size: 0.161,
        color: bands([0, '#fea24e'], [0.46, '#ff3c72']),
        sizeOverLifetime: bloom,
        render: paint('disc', 3),
      }),
      i * 0.195,
    ),
  ),
  part({
    id: 'venom',
    phase: 'loop',
    count: 0,
    rate: 29,
    lifetime: 1.3,
    shape: circle(1.08),
    velocity: [0, 0.91, 0],
    noise: drift(0.29),
    size: [0.054, 0.152],
    sizeOverLifetime: glint,
    color: bands([0, '#cbeb51'], [0.7, '#3bb870']),
    render: paint('ring_hard', 2),
  }),
];
export default defineEffect({
  id: 'zone/bramble_patch',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 69,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
