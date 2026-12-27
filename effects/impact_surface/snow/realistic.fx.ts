// A snowpack depresses in a soft circle. White clumps rise first, followed by a cloud of powdered ice and slowly drifting flecks.
import { stamp, plume, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, bounce, drift, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('pit', 'pit_silt', 1.85, fade('#bdcfd9', '#7892b0'), 2.43),
  plume('puff', 'smoke_billow', swell('#ffffff', '#c9dce9'), 2.71, 2.26, 0.009, [-0.22, 0.26, 0.03]),
  skirt('powder', swell('#f2f8ff', '#b7cede', 0.77), 0.96, 0.71, 1.39),
  part({
    id: 'clots',
    phase: 'impact',
    count: 17,
    lifetime: [0.47, 1.26],
    size: [0.091, 0.214],
    shape: circle(0.115),
    velocity: [0, 2.26, 0],
    speed: [0.34, 1.35],
    rotation: [-175, 175],
    gravity: 7.46,
    collision: { ...bounce, bounce: 0.09 },
    color: fade('#edf5ff', '#9eb8cf'),
    render: paint('puff', 1, 1.15),
  }),
  part({
    id: 'specks',
    phase: 'impact',
    count: 53,
    shape: circle(0.17),
    velocity: [-0.108, 1.44, 0],
    speed: [0.09, 0.74],
    noise: drift(0.24, 2.29),
    size: [0.012, 0.043],
    lifetime: [0.85, 1.93],
    gravity: 1.71,
    color: fade('#f2fcff', '#b3cadc'),
    render: paint('soft_circle', 2, 1.45),
  }),
];
export default defineEffect({
  id: 'impact_surface/snow',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.56,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.56]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
