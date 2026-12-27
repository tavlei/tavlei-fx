// A pressure grate leaks yellow gas in uneven plumes. Iridescent droplets burst over the centre as the warning ring brightens.
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs } from '../../../spec/src/habitat';
import { plot, lamplight } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#b4e429'),

  ...plot('open_valve', period, 2.411, 1, 0, -0.973),
  ...curtain(
    'murk',
    [0, 0.139, -0.485],
    2.792,
    period,
    pulseTone('#28352a', '#42364a', 0.741, 0.937),
    'scribe_halo',
    { order: -2 },
  ),
  ...ring(7, (a, i) => {
    const p = radial(a, 0.327, -0.601),
      t = i * 0.399;
    return [
      ...puffs(
        'leak_' + i,
        p,
        0.083,
        period,
        1.47,
        [0.197 * Math.cos(a), 1.008, 0.051],
        [0.593, 1.388],
        swell('#a8f321', '#659c1c', 0.921),
        paint(sprite('smoke_wisp'), 2, 1.312),
        { rate: 2, count: 6, start: t, noise: 0.269, sheet, speed: [0.031, 0.246] },
      ),
      ...shimmer(
        'gas_' + i,
        'loop',
        p,
        0.156,
        12,
        1.141,
        0.228,
        swell('#e7fd62', '#7fd92b'),
        t,
        1.266,
        'poison_bubble',
      ),
    ];
  }),
  ...lamplight('heat', [0, -0.52, 0.085], period, 1.944, pulseTone('#a5e311', '#93fa2d', 0.449, 0.786)),
];
export default defineEffect({
  id: 'zone/fume_grate',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
