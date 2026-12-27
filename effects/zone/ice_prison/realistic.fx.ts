// Crystal teeth seal a ring in a clockwise wave. The last spire catches the first and a blue pulse flashes across the floor.
import { nib } from '../../../spec/src/channel';
import { stage, solidify } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { echoAt } from '../../../spec/src/wayfinding';
import { foot } from '../../../spec/src/habitat';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...hazard(period, '#65caff'),

  ...ring(9, (a, i) => {
    const t = i * 0.247,
      p = radial(a, 1.026, -0.895);
    return [
      ...stage('ice_' + i, 'frost_pillar', p, t, 1.975, 0.849 + 0.159 * (i % 3), {
        phase: 'loop',
        spin: [0, -i * 40, 0],
        hue: solidify('#e6faff', 0.067, 0.84),
        curve: [
          [0, 0.032],
          [0.164, 1.115],
          [0.249, 1],
          [0.811, 1],
          [1, 0.212],
        ],
      }),
      ...shimmer(
        'dust_' + i,
        'loop',
        p,
        0.084,
        11,
        0.874,
        0.147,
        swell('#f3ffff', '#7cceff'),
        t,
        0.987,
        'snow_flake',
      ),
      ...nib('glint_' + i, [p[0], 0.134 + 0.133 * (i % 3), p[2]], 0.416, 0.535, swell('#e1ffff', '#54c7ff'), {
        phase: 'loop',
        time: t + 0.326,
      }),
    ];
  }),
  ...echoAt('ring', [0, -0.9, 0], 3.343, 1.181, fade('#ddffff', '#217adb'), 'loop', 1.918),
  ...foot('ice_mark', period, 2.353, -0.929, '#28559c', sprite('scribe_circle'), -2, 0.918),
];
export default defineEffect({
  id: 'zone/ice_prison',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
