// A small ghost breaks out of a curl of mist, homes toward its target and dissolves into a cluster of icy lights.
import { cel, bands, bloom, implode, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'mist',
    phase: 'anticipation',
    map: 'dusk_mist',
    lifetime: 0.536,
    size: 1.337,
    sizeOverLifetime: bloom,
  }),
  cel({
    id: 'ghost',
    phase: 'travel',
    space: 'local',
    map: 'dusk_ghost',
    frames: 24,
    cycles: 2,
    size: 1.169,
    lifetime: 0.936,
    rotation: -11,
    order: 3,
  }),
  part({
    id: 'trail',
    phase: 'travel',
    shape: sphere(0.114),
    rate: 42,
    lifetime: 0.617,
    noise: drift(0.284),
    size: [0.238, 0.391],
    velocity: [-0.113, -0.174, 0],
    color: bands([0, '#312352'], [0.431, '#7055c2'], [0.73, '#32afba']),
    sizeOverLifetime: implode,
    render: paint('puff', 0),
  }),
  cel({
    id: 'mark',
    phase: 'impact',
    map: 'dusk_mask',
    frames: 24,
    size: 0.984,
    lifetime: 0.53,
    sizeOverLifetime: glint,
    order: 1,
  }),
  part({
    id: 'seeds',
    phase: 'impact',
    shape: sphere(0.247),
    count: 23,
    speed: [0.477, 1.149],
    lifetime: [0.528, 0.714],
    noise: drift(0.254),
    size: [0.153, 0.296],
    sizeOverLifetime: implode,
    color: bands([0, '#bffff1'], [0.366, '#31d2c4'], [0.681, '#6552cc']),
    render: paint('disc', 2),
  }),
];
export default defineEffect({
  id: 'projectile/specter',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 74,
  duration: 2.019,
  phases: phases(['anticipation', 0.34], ['travel', 1.236], ['impact', 1.526], ['dissipation', 2.019]),
  motion: { kind: 'homing', height: 0.279 },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
