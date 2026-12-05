// smoke_cloud/column, toon: a column of smoke that pours up from a spot. Release: a lobed puff pops out of the ground
// past full size (scale pop) and a ring of small puffs rolls out along the ground. Hold: a stream of lobed puffs rises
// into a column; every puff is two flat tones (a darker, larger back layer peeks out around a lighter front layer) and
// steps darker as it rises, so the column shades from a light base to a dark top; puffs stay opaque and shrink away at
// the top (no alpha fades, so overlaps never go muddy). Dissipation: the stream stops and the last puffs shrink away. Fire tints the base puffs with ember light and lets a few embers rise; neutral is
// plain grey. Fire adds low flame licks at the foot of the column. Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Smoke tones per element: front (light, mid, dark) and back (mid, dark); base = the first band of the front layer. */
type Look = { p: Palette; base: string; front: readonly [string, string, string]; back: readonly [string, string]; licks: number };
const LOOKS: Record<'fire' | 'neutral', Look> = {
  // Fire: warm charcoal greys, the base lit by the embers (orange), embers in the ramp's light stops.
  fire: { p: FIRE, base: '#e2702e', front: ['#8a766e', '#625049', '#433638'], back: ['#3a2e2e', '#241c1e'], licks: 1 },
  // Neutral takes the mid and dark stops of the neutral ramp (smoke is never near-white).
  neutral: { p: NEUTRAL, base: NEUTRAL[2], front: [NEUTRAL[2], NEUTRAL[1], NEUTRAL[1]], back: [NEUTRAL[0], NEUTRAL[0]], licks: 0 },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const puff = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 24, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', rotation: [0, 360], colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
  ...o,
});

const build = ({ p, base, front, back, licks }: Look): Emitter[] => [
  // Back layer of the column: larger, darker puffs that peek out around the front ones (the toon "shadow" tone).
  puff({
    id: 'column_back', phase: 'hold', lifetime: [1.25, 1.4], size: [0.9, 1.05], loop: true, rate: 9, maxParticles: 20,
    bursts: [], shape: { type: 'sphere', radius: 0.14 }, velocity: [0, 1.85, 0],
    noise: { strength: 0.25, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, back[0], 1], [0.45, back[1], 1]]),
    sizeOverLifetime: [[0, 0.35], [0.07, 1.1], [0.15, 0.85], [0.75, 1.3], [1, 0]],
  }),
  // Front layer: lighter puffs, base-lit first, stepping darker as they rise.
  puff({
    id: 'column', phase: 'hold', lifetime: [1.15, 1.3], size: [0.75, 0.88], loop: true, rate: 11, maxParticles: 24,
    bursts: [], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.9, 0],
    noise: { strength: 0.25, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, base, 1], [0.14, front[0], 1], [0.5, front[1], 1], [0.78, front[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.07, 1.05], [0.15, 0.85], [0.75, 1.2], [1, 0]],
  }),
  // Release: a ring of small puffs rolls out along the ground, dark under light.
  puff({
    id: 'roll_back', phase: 'release', lifetime: [0.7, 0.8], size: [0.5, 0.56], speed: [0.9, 1.2], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.2, 0], gravity: 0.5, collision: { plane: 'ground', bounce: 0, dampen: 0.2, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, back[0], 1], [0.55, back[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.8], [1, 0]],
  }),
  puff({
    id: 'roll', phase: 'release', lifetime: [0.6, 0.7], size: [0.4, 0.45], speed: [0.85, 1.1], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.2, 0], gravity: 0.5, collision: { plane: 'ground', bounce: 0, dampen: 0.2, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, front[0], 1], [0.5, front[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.7], [1, 0]],
  }),
  // Release: the first big puff pops out past full size and settles into the base of the column.
  puff({
    id: 'pop_back', phase: 'release', lifetime: 0.7, size: 1.35, maxParticles: 1, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, back[0], 1], [0.6, back[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.35, 1], [0.8, 0.85], [1, 0]],
  }),
  puff({
    id: 'pop', phase: 'release', lifetime: 0.65, size: 1.1, maxParticles: 1, velocity: [0, 0.65, 0],
    colorOverLifetime: bandsAt([[0, front[0], 1], [0.65, front[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.35, 1], [0.8, 0.8], [1, 0]],
  }),
  // Fire only: a burst of flame tongues under the first puff (the release pop, brightest frame).
  {
    id: 'lick_pop', phase: 'release', anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.3, 0.38], speed: [0.3, 0.6],
    size: [0.3, 0.36], rate: 0, bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0, 0.7, 0], gravity: -1.5,
    colorOverLifetime: bandsAt([[0, p[4], licks], [0.25, p[3], licks], [0.6, p[2], licks]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.3, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Fire only: low flame licks at the foot of the column, the brightest value of the effect (neutral hides them, a = 0).
  {
    id: 'licks', phase: 'hold', anchor: 'source', loop: true, maxParticles: 24, lifetime: [0.3, 0.36], speed: 0,
    size: [0.24, 0.28], rate: 55, bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.16 }, space: 'world',
    velocity: [0, 1, 0], gravity: -3,
    colorOverLifetime: bandsAt([[0, p[3], licks], [0.4, p[2], licks]]),
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Embers (fire) or motes (neutral): a few hard little sparks carried up the column.
  {
    id: 'motes', phase: 'hold', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.9, 1.2], speed: [0.1, 0.3],
    size: [0.05, 0.07], rate: 5, bursts: [], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.85, 0],
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 0.8, octaves: 1 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'smoke_cloud/column',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'release', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(LOOKS.fire) }, neutral: { gradients: grads(LOOKS.neutral) } },
  materials: { smoke: { nodes: [{ node: 'soft', distance: 0.3 }] } },
  emitters: build(LOOKS.fire),
});
