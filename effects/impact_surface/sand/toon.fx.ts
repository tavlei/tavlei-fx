// impact_surface/sand, toon (earth): a shot hits loose sand. Impact: a pale outlined puff of sand pops out of the hole
// (the brightest thing in frames 1-2) and a narrow cone of fine sand sprays straight up: thin streaks with sunlit heads
// and a scatter of grains. The spray falls fast and is gone before the dust. A low skirt of outlined dust lumps rolls
// out along the ground all round the hole, and a shallow pit opens: a pale rim of thrown sand round a darker dip.
// Linger: the skirt drifts out and settles. Dissipation: the skirt lumps shrink away keeping colour and outline, and the
// pit closes last. Sand bands on the earth ramp's hues, a little paler and less saturated (basic tier). Elevated view.
// Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Dry sand on the earth ramp's hues (taxonomy/element.yaml earth), toned down: shadow, damp, sand, sunlit, glint. */
const SAND: Palette = ['#3a2a18', '#7a5e3a', '#b8955e', '#e2ca94', '#f8efd6'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Outlined lobed lump (dark outline, mid band, light body baked in; the gradient tints it). */
const LUMP = { file: 'textures/toon/frost_puff.png' } as const;
const lump = (order?: number) => ({ mode: 'billboard' as const, texture: LUMP, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const sprite = (order?: number) => ({ mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: 'puff' | 'disc', order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });

/** Skirt lumps: heading (degrees round the hole), speed out (m/s), start (s). */
const SKIRT: [deg: number, speed: number, t: number][] = [[10, 1.3, 0.04], [62, 1.1, 0.05], [115, 1.35, 0.04], [170, 1.15, 0.06], [222, 1.3, 0.05], [275, 1.2, 0.04], [325, 1.1, 0.06]];
const PIT_SIZE: Emitter['sizeOverLifetime'] = [[0, 0.2], [0.06, 1.12], [0.12, 1], [0.74, 1], [1, 0]];

function build(p: Palette): Emitter[] {
  return [
    // Pit: a pale rim of thrown sand under a darker shallow dip; it closes last.
    em({ id: 'pit_rim', phase: 'impact', lifetime: 1.22, size: 1.15, bursts: [{ time: 0.02, count: 1 }], velocity: [0, 0.0001, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 1]]), sizeOverLifetime: PIT_SIZE, render: flat('puff', -1) }),
    em({ id: 'pit', phase: 'impact', lifetime: 1.24, size: 0.62, bursts: [{ time: 0.02, count: 1 }], velocity: [0, 0.0001, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: PIT_SIZE, render: flat('disc', -1) }),
    // Skirt: low outlined dust lumps roll out along the ground all round the hole, then shrink away.
    ...SKIRT.map(([deg, v, t], i) => {
      const r = (deg * Math.PI) / 180;
      return em({
        id: `skirt_${i}`, phase: 'impact', lifetime: [0.85, 1.0], size: [0.55, 0.7], bursts: [{ time: t, count: 1 }], rotation: [0, 360],
        velocity: [Math.cos(r) * v, 0.18, Math.sin(r) * v],
        colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.65, 0.9], [1, 0]], render: lump(),
      });
    }),
    // Spray: a narrow cone of fine sand streaks straight up; sunlit heads, falls fast.
    em({ id: 'spray', phase: 'impact', lifetime: [0.5, 0.62], size: [0.2, 0.26], speed: [0.6, 1.4], maxParticles: 24,
      bursts: [{ time: 0, count: 22 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 7.2, 0], gravity: 24,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]), sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0.2]], render: { ...streak(0.12), order: 1 } }),
    // Grains: a scatter of sand grains thrown a little wider; they fall fast too.
    em({ id: 'grains', phase: 'impact', lifetime: [0.55, 0.66], size: [0.07, 0.1], speed: [1.0, 2.2], maxParticles: 22,
      bursts: [{ time: 0.02, count: 20 }], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 6.2, 0], gravity: 24,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]], render: sprite(1) }),
    // Burst: a pale outlined puff of sand pops out of the hole for two frames: the brightest thing on screen.
    em({ id: 'burst', phase: 'impact', lifetime: [0.12, 0.14], size: [0.7, 0.85], speed: [0.4, 0.8], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 1.3, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]], render: lump(1) }),
  ];
}

const emitters = build(SAND);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/sand',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.75 },
    { name: 'dissipation', start: 0.75, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(SAND) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 25, seconds: 0.07 }] },
  rigView: 'elevated',
});
