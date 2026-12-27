// New drops cling to the lens. Gravity pulls the larger ones into long trails that refract the picture as they slide.
import { pulseTone } from '../../../spec/src/conditions';
import { lens, streamDrop } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, swell, paint, phases, part, at, tau, colors } from '../../../spec/src/layers';
const period = 4.331;
const emitters: Emitter[] = [
  lens('cold', 'lens_pulse', period, pulseTone('#283d56', '#3b5e76', 0.614, 0.751), -2),
  ...Array.from({ length: 42 }, (_, i) => {
    const a = (tau * i) / 42,
      r = 1.184 + 0.441 * Math.sin(18.51 * i);
    const angle = 7 * Math.sin(i * 14.177);
    const s = 0.216 + 0.436 * (0.5 + 0.5 * Math.sin(i * 7.451));
    const p: Vec3 = [
      r * 1.026 * Math.cos(a),
      (0.415 + 0.712 * Math.sin(a * r + 0.26)) * (i % 3 === 2 ? 0.127 : 1) + 0.243 * Math.cos(i * 4.183),
      0,
    ];
    if (Math.abs(p[0]) < 0.439 && Math.abs(p[1]) < 0.514) p[0] += p[0] < 0 ? -0.68 : 0.68;
    const u = (i * 1.61803) % 1;
    const life = 1.143 + 0.529 * Math.cos(i * 1.718) ** 2;
    const when = u * period;
    const g = i % 5 === 0 || p[1] < -0.121 ? 0.049 : 0.604;
    return [
      ...streamDrop('rain_' + i, p, when, life, s, swell('#d4efff', '#99c5fc', 0.944), g, angle),
      ...at(
        p,
        part({
          id: 'light_' + i,
          phase: 'loop',
          lifetime: life,
          size: s,
          velocity: [0.096 * g, -0.083 * g, 0],
          gravity: g,
          rotation: angle,
          color: swell('#c8f3ff', '#629cd7', 0.817),
          render: paint(sprite('lens_drop'), 2, 1.351),
        }),
        when,
      ),
    ];
  }).flat(),
];
export default defineEffect({
  id: 'screen/rain_lens',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 4.331,
  phases: phases(['loop', 4.331]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  materials: {
    water: { nodes: [{ node: 'refraction', source: 'radial', strength: 0.039, scale: 1, scroll: [0, 0] }] },
  },
});
