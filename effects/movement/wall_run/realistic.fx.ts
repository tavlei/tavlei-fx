// A climbing run is marked by three scuffs. Flecks peel away from each step at a different angle.
import { thread, inks } from '../../../spec/src/channel';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, paint, phases, part, at, ring, colors } from '../../../spec/src/layers';
const tint = fade('#906951', '#645653', 0.879);
const emitters: Emitter[] = [
  ...ring(3, (a, i) => {
    const p: Vec3 = [-0.867 + 0.826 * i, 0.687 + i * 0.558, 0.068];
    const t = 0.234 * i;
    return [
      ...at(
        p,
        part({
          id: 'grip_' + i,
          phase: 'anticipation',
          lifetime: 1.173,
          size: 0.829,
          rotation: -49 + (i % 2) * 29,
          color: tint,
          render: paint(sprite('pace_tread'), 0),
        }),
        t,
      ),
      ...at(
        p,
        part({
          id: 'scar_' + i,
          phase: 'anticipation',
          lifetime: 1.091,
          size: 0.926,
          rotation: 42,
          color: tint,
          render: paint(sprite('pace_scrape'), -1),
        }),
        t + 0.037,
      ),
      ...gritKick('kick_' + i, p, [-0.221, -0.16, 0.372], { amount: 17, life: 0.713, speed: 0.814, time: t }),
      ...dustRoll('puff_' + i, p, [-0.268, 0.169, 0.18], 0.928, 0.766, { time: t, tilt: -32, kind: 'smoke_wisp' }),
      ...thread(
        'air_' + i,
        p,
        [p[0] + 0.674, p[1] + 0.491, 0.11],
        0.073,
        0.293,
        fade('#dfd9ca', '#968475', 0.756),
        { time: t, stretch: 0.181, tail: 0.45 },
      ),
    ];
  }),
];
export default defineEffect({
  id: 'movement/wall_run',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.719,
  phases: phases(['anticipation', 0.813], ['release', 0.977], ['dissipation', 1.719]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    wind: inks(emitters, {
      grip: fade('#677579', '#49575b'),
      scar: fade('#879b9e', '#5e7174'),
      kick: fade('#c9c4be', '#818094'),
      puff: fade('#cfdfdc', '#6a9098', 0.76),
      air: fade('#e6fffd', '#85b4c1'),
    }),
  }),
  emitters,
});
