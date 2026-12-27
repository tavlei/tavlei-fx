// A continuous rake made of overlapping short beam sections. The leading edge flashes white and the scar continues to smoulder behind it.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  gradient,
  fade,
  swell,
  paint,
  glow,
  streak,
  flat,
  phases,
  part,
  at,
  stroke,
  stable,
  colors,
} from '../../../spec/src/layers';
const sections = Array.from({ length: 20 }, (_, i) => {
  const f = i / 19,
    time = stable(i * 0.056);
  const tip: Vec3 = [stable(0.79 + 1.62 * f), -0.97, stable(0.96 - 1.92 * f)];
  const link = { anchor: 'source', aim: true } as const;
  return [
    ...stroke('beam_' + i, 'hold', [0, 0, 0], tip, 0.102, 0.1, fade('#ffb244', '#ce3a11'), {
      ...link,
      time,
      order: 1,
    }),
    ...stroke('heart_' + i, 'hold', [0, 0, 0], tip, 0.035, 0.096, fade('#fff9de', '#ffdb79'), {
      ...link,
      time,
      order: 2,
      intensity: 1.6,
    }),
    ...at(
      tip,
      part({
        id: 'steel_' + i,
        phase: 'hold',
        ...link,
        count: 4,
        size: [0.015, 0.042],
        lifetime: [0.18, 0.38],
        shape: sphere(0.06),
        speed: [0.32, 0.97],
        velocity: [-0.15, 1.35, 0],
        gravity: 4.1,
        color: fade('#fff6cb', '#f97c1d'),
        render: streak(0.054, 1, 1.22),
      }),
      time,
    ),
    ...at(
      tip,
      part({
        id: 'scar_' + i,
        phase: 'hold',
        ...link,
        lifetime: 1.04,
        size: 0.45,
        color: gradient([0, '#fff2b2', 1], [0.13, '#ea6c28', 1], [0.35, '#5c3222', 0.95], [1, '#37211b', 0]),
        render: flat(sprite('zone_mine_scorch'), -2),
      }),
      time,
    ),
    ...(i % 2 === 0
      ? at(
          tip,
          part({
            id: 'tongue_' + i,
            phase: 'hold',
            ...link,
            lifetime: 0.79,
            size: 0.69,
            textureSheet: { ...sheet, mode: 'fps', fps: 28.981, startFrame: [0, 63] },
            velocity: [0.09, 0.44, 0],
            rotation: [-17, 12],
            color: fade('#ffffff'),
            render: paint(clip('fire_torch_a_s702'), 0, 1.14),
          }),
          time + 0.061,
        )
      : []),
  ];
}).flat();
const emitters: Emitter[] = [
  part({
    id: 'lance',
    phase: 'anticipation',
    lifetime: 0.36,
    size: 0.44,
    color: swell('#fff3da', '#ff8625'),
    render: glow(1.3, 1, sprite('contact_burst')),
  }),
  part({
    id: 'burst',
    phase: 'release',
    lifetime: 0.25,
    size: 0.35,
    color: fade('#fffbd4', '#ed690e'),
    render: paint(sprite('contact_burst'), 1, 1.52),
  }),
  ...sections,
];
export default defineEffect({
  id: 'beam/sweep',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 67,
  duration: 2.74,
  phases: phases(['anticipation', 0.28], ['release', 0.39], ['hold', 1.57], ['dissipation', 2.74]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
