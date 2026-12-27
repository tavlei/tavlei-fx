// The first leaf turns on the gutter. Letters rise from the illuminated initials and converge in a star.
import { prop } from '../../../spec/src/skyfall';
import { inks, nib } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  drift,
  gradient,
  fade,
  swell,
  solid,
  glow,
  streak,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const base: Vec3 = [0, 0.67, 0.01],
  tilt = 26,
  ink = fade('#fff2b4', '#ff762e');
const paper = gradient([0, '#fff2e2', 0], [0.086, '#fff9f0', 1], [0.77, '#fff6e7', 1], [1, '#ffcf95', 0]);
const emitters: Emitter[] = [
  ...at(
    base,
    part({
      id: 'binding',
      phase: 'anticipation',
      rotation3d: [tilt, 0, 0],
      size: 1.34,
      lifetime: 2.11,
      color: paper,
      render: prop('codex', 1, 1.09),
    }),
  ),
  ...Array.from({ length: 12 }, (_, i) =>
    at(
      [0, 0.699, 0.024],
      part({
        id: 'page_' + i,
        phase: 'anticipation',
        size: 1.34,
        lifetime: 0.09,
        rotation3d: [tilt, 0, 9 + 160 * (i / 11) ** 1.35],
        color: solid('#fff3cb', 0.97),
        render: { ...prop('folio', 2, 1.06), cull: 'none' },
      }),
      0.097 + i / 15,
    ),
  ).flat(),
  ...ring(12, (ang, i) => {
    const x = (i % 2 === 0 ? -1 : 1) * (0.33 + (0.39 * (i % 5)) / 4);
    return at(
      [x, 0.88, 0.21 * Math.sin(ang)],
      part({
        id: 'letter_' + i,
        phase: 'anticipation',
        size: 0.16 + (0.122 * (i % 4)) / 3,
        lifetime: 0.63 + (0.27 * (i % 3)) / 2,
        velocity: [-x * 0.86, 1.17 + (0.37 * (i % 4)) / 3, -0.05],
        noise: drift(0.19),
        rotation: [-23, 23],
        textureSheet: chips,
        color: ink,
        render: glow(1.61, 4, sprite('scribe_type')),
      }),
      0.083 * i,
    );
  }),
  ...at(
    [0, 0.82, 0],
    part({
      id: 'furnace',
      phase: 'anticipation',
      size: 1.83,
      lifetime: 1.72,
      color: swell('#ff5d1a', '#ffa340', 0.81),
      render: glow(0.89, 3),
    }),
  ),
  ...at(
    [0, 0.83, 0],
    part({
      id: 'fly',
      phase: 'anticipation',
      count: 63,
      shape: sphere(0.51),
      velocity: [-0.05, 0.76, 0],
      speed: [0.18, 0.74],
      noise: drift(0.54),
      size: [0.013, 0.053],
      lifetime: [0.82, 1.72],
      color: ink,
      render: glow(1.84, 5),
    }),
  ),
  ...nib('incipit', [0, 1.918, -0.018], 1.77, 0.67, ink, { phase: 'release' }),
  ...at(
    [0, 1.92, -0.03],
    part({
      id: 'stamp',
      phase: 'release',
      size: 1.68,
      lifetime: 0.92,
      color: ink,
      sizeOverLifetime: [
        [0, 0.31],
        [0.17, 0.67],
        [1, 1],
      ],
      render: glow(1.52, 4, sprite('scribe_circle')),
    }),
  ),
  ...at(
    [0, 1.92, 0],
    part({
      id: 'scorch',
      phase: 'release',
      count: 44,
      shape: sphere(0.061),
      speed: [0.5, 2.41],
      gravity: 3.08,
      size: [0.016, 0.048],
      lifetime: [0.22, 0.61],
      color: ink,
      render: streak(0.058, 5, 1.73),
    }),
  ),
];
export default defineEffect({
  id: 'cast/tome',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.23,
  phases: phases(['anticipation', 1.21], ['release', 1.55], ['dissipation', 2.23]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    water: inks(emitters, {
      letter: fade('#c6ffff', '#2aaaff'),
      furnace: swell('#048dd1', '#3affda', 0.69),
      fly: fade('#bfffff', '#3092ec'),
      incipit: fade('#ffffff', '#01cbea'),
      stamp: fade('#b5ffff', '#3998eb'),
      scorch: fade('#effffa', '#1095fa'),
    }),
  }),
  emitters,
});
