import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Low-saturation tiers: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

/** Bubble radius (m) around the shielded unit (the effect's target, at chest height); ring_hard's outer edge sits at
 * 0.9 of the half size. */
const R = 0.85;
const ringSize = (r: number) => (2 * r) / 0.9;

// shield/hit_ripple, toon: a hit lands on a unit's bubble shield. It plays from the attacker (source) to the shielded
// unit (target); the deflect layers are aimed back toward the attacker. Impact: the bubble shows itself for a moment (a
// faint fill, a dark outline ring and a light rim), a two-frame star flash marks the hit, and three ripple rings run
// out from the hit to the rim, one after another, each darker. Deflected sparks fly back toward the attacker. The
// bubble fades by alpha. Defensive tier: low saturation (muted ramp), medium size. Side rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'fill', phase: 'impact', lifetime: 0.5, size: ringSize(R) * 0.95,
    colorOverLifetime: bandsAt([[0, p[2], 0.4], [0.2, p[2], 0.28], [0.55, p[1], 0.18], [0.8, p[1], 0.07]]),
    sizeOverLifetime: [[0, 1.04], [0.15, 0.98], [0.3, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim_back', phase: 'impact', lifetime: 0.5, size: ringSize(R) * 1.08,
    colorOverLifetime: bandsAt([[0, p[0], 0.8], [0.5, p[0], 0.55], [0.8, p[0], 0.2]]),
    sizeOverLifetime: [[0, 1.04], [0.15, 0.98], [0.3, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim', phase: 'impact', lifetime: 0.5, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.5, p[2], 0.75], [0.8, p[1], 0.3]]),
    sizeOverLifetime: [[0, 1.04], [0.15, 0.98], [0.3, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Ripples run out from the hit (the bubble's centre on screen) to the rim.
  em({
    id: 'ripple', phase: 'impact', lifetime: 0.32, size: ringSize(R) * 0.98, maxParticles: 4,
    bursts: [{ time: 0, count: 1 }, { time: 0.08, count: 1 }, { time: 0.16, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 0.95], [0.6, p[1], 0.7], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.1], [0.4, 0.75], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.1, rotation: [0, 30], aim: true,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Deflected sparks: local space, aimed, so the drift sends them back toward the attacker (local -X).
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.09, 0.13], speed: [1.5, 2.5], maxParticles: 24, aim: true,
    bursts: [{ time: 0, count: 16 }], shape: { type: 'sphere', radius: 0.15 }, space: 'local', velocity: [-2.2, 0.6, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
/** Defensive tier: the element ramp muted 35 % toward grey. */
const tier = (p: Palette): Palette => muted(p, 0.35);

export default defineEffect({
  id: 'shield/hit_ripple',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'hold', start: 0.14, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(tier(p)) }])),
  emitters: build(tier(RAMPS.arcane!)),
  lights: [{ id: 'hit_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0.2]], range: 3 }],
});
