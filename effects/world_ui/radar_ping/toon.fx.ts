// A scanning arm circles a radar plate. Each contact blooms once as the sweep crosses its bearing and sends up a locator dot.
import { cel, bands, pop, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { paint, flat, phases, part, at, stable, radial, tau, colors } from '../../../spec/src/layers';
const contacts = [
  [0.25, 0.519],
  [2.27, 0.38],
  [4.14, 0.635],
  [5.89, 0.351],
] as const;
const emitters: Emitter[] = [
  cel({ id: 'radar', phase: 'loop', map: 'coil_radar', frames: 24, lifetime: 2.84, size: 3.17, ground: true }),
  ...contacts.flatMap(([a, r], i) => {
    const p = radial(a, r * 1.585, 0.04);
    const time = stable((a / tau) * 2.84);
    return [
      ...at(
        p,
        part({
          id: 'echo_' + i,
          phase: 'loop',
          lifetime: 0.877,
          size: 0.654,
          color: ink('#fff484'),
          sizeOverLifetime: out,
          render: flat('ring_hard', 2),
        }),
        time,
      ),
      ...at(
        p,
        part({
          id: 'rise_' + i,
          phase: 'loop',
          lifetime: 1.4,
          size: 0.197,
          velocity: [0, 0.53, 0],
          sizeOverLifetime: pop,
          color: bands([0, '#ffe17c'], [0.41, '#ff8d45'], [0.794, '#e25554']),
          render: paint('disc', 3),
        }),
        time,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'world_ui/radar_ping',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point', 'area'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 71,
  duration: 2.84,
  phases: phases(['loop', 2.84]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
