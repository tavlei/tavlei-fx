// impact_surface/dirt, toon (physical, earth): a shot hits soft soil. Impact: a dull lobed pop of loose earth at the
// hole for two frames (dark-backed), and a short narrow column of soil jets straight up: dark streaks of spray with a lit
// head, lumpy clods tumbling in it. Linger: the clods reach the top of the column, hang for a beat and fall back with
// a dull thud (they barely bounce), crumbs patter down around the hole, and a low brown haze rolls at the base. A soft
// lobed scuff darkens the ground under it. Dissipation: the haze shrinks, the crumbs settle, the scuff steps down last.
// Own soil ramp for physical (the physical ramp is grey-brown), the element ramp for earth, a slate ramp for neutral;
// every band has its own luminance. Basic tier, elevated view. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Soil, dark to light: wet shadow, loam, dry soil, sunlit crumb, pale dust. */
const SOIL: Palette = ['#241a12', '#5a3f28', '#8f6a44', '#c9a57a', '#f0e2c8'];
/** taxonomy/element.yaml earth ramp. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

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
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'puff' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** Soil lands dead: almost no bounce. */
const thud = { plane: 'ground' as const, bounce: 0.12, dampen: 0.8, lifetimeLoss: 0.3 };

function build(p: Palette): Emitter[] {
  return [
    // Scuff: a soft lobed dark patch on the ground that outlasts the rest.
    em({ id: 'scuff', phase: 'impact', lifetime: 1.3, size: 1.5, rotation: 30, colorOverLifetime: bandsAt([[0, p[1], 0.92], [0.55, p[1], 0.7], [0.8, p[1], 0.42]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.05], [0.2, 1], [1, 1]], render: flat('puff', -1) }),
    // Haze: a low brown roll of dust at the base, muted, alpha bands.
    em({ id: 'haze', phase: 'impact', lifetime: [0.6, 0.75], size: [0.8, 1.0], speed: [0.9, 1.4], maxParticles: 6,
      bursts: [{ time: 0.04, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[2], 0.9], [0.4, p[1], 0.75], [0.75, p[1], 0.4]]), sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.05], [1, 0]], render: sprite('puff') }),
    // Spray: the column, dark streaks with a lit head straight up, falling back.
    em({ id: 'spray', phase: 'impact', lifetime: [0.5, 0.65], size: [0.22, 0.3], speed: [0.4, 0.9], maxParticles: 14,
      bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 7.5, 0], gravity: 15,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[1], 1], [0.7, p[0], 0.8]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]], render: streak(0.07) }),
    // Clods: lumpy soil balls tumbling up the column; lit as they leave, dark loam as they fall; dead thud.
    em({ id: 'clods', phase: 'impact', lifetime: [0.95, 1.1], size: [0.34, 0.48], speed: [0.6, 1.5], maxParticles: 9,
      bursts: [{ time: 0.01, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 6.4, 0], gravity: 13, rotation: [0, 360],
      collision: thud, colorOverLifetime: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.6, p[1], 1]]), sizeOverLifetime: [[0, 0.6], [0.1, 1], [0.85, 1], [1, 0]], render: sprite('puff', 1) }),
    // Crumbs: small bits thrown wider that patter down around the hole.
    em({ id: 'crumbs', phase: 'impact', lifetime: [0.8, 1.0], size: [0.1, 0.14], speed: [1.4, 2.4], maxParticles: 18,
      bursts: [{ time: 0.02, count: 16 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 5, 0], gravity: 12, rotation: [0, 360],
      collision: thud, colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('disc', 1) }),
    // Pop: a dull lobed burst of loose earth at the hole, two frames, dark-backed.
    em({ id: 'pop_back', phase: 'impact', lifetime: 0.11, size: 1.7, rotation: 20, colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]], render: sprite('puff', 1) }),
    em({ id: 'pop', phase: 'impact', lifetime: 0.1, size: 1.38, rotation: 20, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]], render: sprite('puff', 1) }),
  ];
}

const emitters = build(SOIL);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/dirt',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(SOIL) }, earth: { gradients: grads(EARTH) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 25, seconds: 0.08 }] },
  rigView: 'elevated',
});
