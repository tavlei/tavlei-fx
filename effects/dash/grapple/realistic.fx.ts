// A three-fluked hook unspools the tether. The line tightens and a steel ring races forward behind it.
import { filings, aperture } from '../../../spec/src/voltage';
import { prop } from '../../../spec/src/skyfall';
import { thread, inks, inscription } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, fade, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const wire = fade('#8f9db2', '#3d4751'),
  gold = fade('#ffea9e', '#f7a54a');
const emitters: Emitter[] = [
  aperture('kick', 'anticipation', 0.026, 0.708, 0.279, gold, 'source'),
  part({
    id: 'hook',
    phase: 'travel',
    space: 'local',
    aim: true,
    lifetime: 0.392,
    size: 0.777,
    color: solid('#fffaff'),
    rotation3d: [8, 0, 0],
    render: prop('grapnel', 2, 1.374),
  }),
  ...inscription(
    'tow',
    [
      [0, 0, 0],
      [0.349, -0.013, 0],
      [0.712, -0.014, 0.006],
      [1.053, -0.021, 0],
      [1.413, -0.008, 0.019],
      [1.82, 0, 0.018],
    ],
    0.061,
    0.376,
    0.591,
    wire,
    { aim: true, phase: 'travel', intensity: 1.14 },
  ),
  ...inscription(
    'threads',
    [
      [0, 0, 0],
      [0.347, -0.01, 0],
      [0.712, -0.02, 0.006],
      [1.053, -0.018, 0],
      [1.413, -0.004, 0.019],
      [1.82, 0, 0.018],
    ],
    0.02,
    0.376,
    0.719,
    solid('#efa74c'),
    { aim: true, phase: 'travel', order: 3 },
  ),
  part({
    id: 'latch',
    phase: 'impact',
    size: 0.78,
    lifetime: 0.744,
    rotation3d: [8, 0, 0],
    color: gradient([0, '#fff9f6', 1], [0.72, '#dcbf97', 1], [1, '#ad7459', 0]),
    aim: true,
    render: prop('grapnel', 2, 1.23),
  }),
  filings('contact', 'impact', 21, 1.154, [0.242, 0.47, 0], 0.472),
  ...at(
    [0, 0, 0],
    part({
      id: 'pulley',
      phase: 'impact',
      aim: true,
      anchor: 'source',
      lifetime: 0.489,
      velocity: [4.063, 0, 0],
      size: 0.446,
      rotation3d: [0, 0, 79],
      color: solid('#f0c784'),
      render: {
        ...paint({ file: 'textures/toon/solid.png' }, 1, 1.281),
        mode: 'mesh',
        mesh: { procedural: 'ring', inner: 0.284, outer: 0.443, segments: 24 },
        cull: 'none',
      },
    }),
    0.029,
  ),
  ...thread('snap', [0, 0, 0.012], [2, 0, 0.014], 0.069, 0.485, gold, {
    aim: true,
    phase: 'impact',
    time: 0.027,
    stretch: 0.108,
    tail: 0.414,
  }),
  ...dustRoll('dust', [0.021, -0.003, 0], [0.162, 0.118, 0], 0.874, 0.59, {
    phase: 'impact',
    anchor: 'target',
    kind: 'smoke_wisp',
  }),
];
export default defineEffect({
  id: 'dash/grapple',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.562,
  phases: phases(['anticipation', 0.19], ['travel', 0.572], ['impact', 0.722], ['dissipation', 1.562]),
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: colors('physical', {
    neutral: inks(emitters, {
      kick: fade('#fffafa', '#a8a5b2'),
      threads: fade('#d5e3ff', '#838da3'),
      contact: fade('#fff1d4', '#d0947c'),
      pulley: solid('#d4d9db'),
      snap: fade('#e4edfc', '#898aa3'),
    }),
  }),
  emitters,
});
