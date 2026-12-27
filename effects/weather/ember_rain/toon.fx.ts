// Slow soot flakes hang against an angled shower of hot cinders. Each large ember flares once at ground level.
import { cel, bands, glint } from '../../../spec/src/cels';
import { blast } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, streak, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 16 }, (_, i) =>
    at(
      [(i % 6) * 0.511 - 1.579, 1.511 - (i % 3) * 0.283, ((i % 4) - 2) * 0.182],
      part({
        id: 'rain_' + i,
        phase: 'loop',
        lifetime: 1.606,
        size: [0.087, 0.184],
        shape: sphere(0.149),
        speed: 0.128,
        velocity: [0.53, -1.328, 0],
        gravity: 0.293,
        rotation: -22,
        count: 7,
        color: bands([0, '#d44026'], [0.16, '#ff953e'], [0.64, '#ffce59'], [0.905, '#842945']),
        sizeOverLifetime: glint,
        render: streak(0.167, 1, 1, 'streak'),
      }),
      i * 0.22,
    ),
  ).flat(),
  ...Array.from({ length: 7 }, (_, i) =>
    at(
      [i * 0.416 - 1.193, -0.938, 0.024],
      blast({ id: 'sputter_' + i, anchor: 'source', phase: 'loop', size: 0.695, lifetime: 0.51 }),
      i * 0.507,
    ),
  ).flat(),
  cel({
    id: 'ash',
    phase: 'loop',
    rate: 9.09,
    count: 0,
    map: 'forge_coal',
    frames: 1,
    size: [0.074, 0.157],
    lifetime: 2.071,
    velocity: [0.237, -0.293, 0],
    noise: drift(0.173),
    rotation: [-150, 154],
    shape: sphere(1.189),
    sizeOverLifetime: glint,
    order: 2,
  }),
];
export default defineEffect({
  id: 'weather/ember_rain',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 73,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
