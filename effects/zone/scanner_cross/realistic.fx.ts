// Four narrow laser lines scan the floor in a rotating cross. Short sparks appear just where the beams meet the perimeter.
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, solid, phases, stroke, radial, tau, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#ff4828'),

  ...plot('ratchet', period, 1.856, 0.934, 0),
  ...clockwork('lens', 'laser_cross', period, 45, (t) => ({ p: [0, -0.612, 0], spin: [0, 90 * t, 0] })),
  ...ring(4, (a, k) =>
    Array.from({ length: 30 }, (_, i) => {
      const turn = a - (i / 30) * tau * 0.25,
        tip = radial(turn, 1.521, -0.822);
      const pos = radial(turn, 0.371, -0.427);
      return [
        ...stroke('ray_' + k + '_' + i, 'loop', pos, tip, 0.138, 0.111, solid('#ff1e53'), {
          anchor: 'source',
          texture: 'disc',
          intensity: 1.737,
          time: i * 0.1 + 0.008,
          order: 3,
        }),
        ...(i % 3
          ? []
          : shimmer(
              'glitch_' + k + '_' + i,
              'loop',
              tip,
              0.041,
              6,
              0.277,
              0.104,
              fade('#fff45c', '#ff4411'),
              i * 0.1,
              0.414,
              'pit_star',
            )),
      ];
    }).flat(),
  ),
  ...lamplight('signal', [0, -0.097, 0.237], period, 1.112, pulseTone('#ff3821', '#ff7219', 0.439, 0.811)),
];
export default defineEffect({
  id: 'zone/scanner_cross',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
