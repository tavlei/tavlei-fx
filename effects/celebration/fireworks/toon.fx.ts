// celebration/fireworks, toon (neutral; damage tier): one firework. Launch (anticipation): a rocket head rises from the
// ground on a tapered ribbon (dark band outside, pale band inside) and slows near the top. Burst: where the rocket dies, a
// four-point flash pops with a dark backing star over a low bloom, and a sphere of comet
// sparks (tapered ribbons, pointed tails) flies out in two shells that droop under gravity and step down in value.
// Residue: small stars crackle (blink on and off) around the shell after it fades, and a few slate puffs hang and thin.
// Neutral: the taxonomy slate ramp in hard bands, near-white only at the burst. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const P: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
/** Residue smoke: a cool slate below the ramp's mid band (lower value than every spark). */
const SMOKE = ['#5a5a62', '#44444b'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Rocket flight: it rises with `RISE` m/s and slows under `PULL` to its apex near 1.75 m; it dies just before. */
const RISE = 7.8;
const PULL = 17.3;
const FLIGHT = 0.44;
const END = 1.8;

const WHITE: Gradient = [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }];
/** Comet ribbon: thick at the head, pointed tail. */
const comet = (len: number) => ({ lifetime: len, width: [[0, 1], [0.35, 0.75], [1, 0.05]] as [number, number][], colorOverTrail: WHITE, minVertexDistance: 0 });

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard' | 'puff' | 'soft_circle', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ mode: 'billboard' as const, texture, blend, intensity: 1 });
const rocket = { velocity: [0, RISE, 0] as [number, number, number], gravity: PULL, lifetime: FLIGHT, phase: 'anticipation' as const };
const BURST_SUBS = ['burst_smoke', 'burst_glow', 'sparks_outer', 'sparks_inner', 'crackle', 'burst_flash_back', 'burst_flash']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order is emitter order (one order): smoke and glow behind, launch, sparks, crackle, the flash on top.
const emitters: Emitter[] = [
  // Residue: a few slate puffs around the burst; hidden for their first fifth, then they hang, swell and thin.
  em({
    id: 'burst_smoke', sub: true, lifetime: [1.0, 1.2], size: [0.38, 0.5], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    speed: [0.25, 0.45], shape: { type: 'sphere', radius: 0.3 }, rotation: [0, 360], velocity: [0, 0.15, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.4], [0.6, SMOKE[1], 0.28], [0.82, SMOKE[1], 0.14]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.4, 0.8], [1, 1.25]],
    render: sprite('puff'),
  }),
  // Burst light: a low additive bloom, gone in three frames.
  em({
    id: 'burst_glow', sub: true, lifetime: 0.3, size: 2.4,
    colorOverLifetime: [{ t: 0, color: P[3], a: 0.14 }, { t: 0.5, color: P[2], a: 0.07 }, { t: 1, color: P[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.1]],
    render: sprite('soft_circle', 'additive'),
  }),
  // Launch kick: slate puffs at the ground as the rocket leaves.
  em({
    id: 'launch_puffs', phase: 'anticipation', lifetime: [0.45, 0.6], size: [0.22, 0.3], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    speed: [0.5, 0.9], shape: { type: 'circle', radius: 0.08 }, rotation: [0, 360], velocity: [0, 0.4, 0], gravity: 0.6,
    colorOverLifetime: bandsAt([[0, P[2], 0.85], [0.35, SMOKE[0], 0.7], [0.7, SMOKE[1], 0.35]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.2]],
    render: sprite('puff'),
  }),
  em({
    id: 'launch_flash', phase: 'anticipation', lifetime: 0.14, size: 0.45,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: sprite('star'),
  }),
  // Rocket ribbon: a dark outer band and a pale inner band ride the same flight (no randomness, so they stay aligned).
  // Bands hide for their first few records (a ribbon of two points folds into a bow tie).
  em({
    id: 'rocket_trail_back', ...rocket, size: 0.16, trail: comet(0.42),
    colorOverLifetime: bandsAt([[0, P[1], 0], [0.08, P[1], 1]]),
    render: sprite('disc'),
  }),
  em({
    id: 'rocket_trail', ...rocket, size: 0.09, trail: comet(0.36),
    colorOverLifetime: bandsAt([[0, P[3], 0], [0.08, P[3], 1], [0.7, P[4], 1]]),
    render: sprite('disc'),
  }),
  em({
    id: 'rocket_head_back', ...rocket, size: 0.22,
    colorOverLifetime: bandsAt([[0, P[1], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.8, 0.9], [1, 1.1]],
    render: sprite('disc'),
  }),
  // The rocket head; its death fires the burst.
  em({
    id: 'rocket_head', ...rocket, size: 0.14, subEmitters: BURST_SUBS,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.6, P[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.8, 0.9], [1, 1.1]],
    render: sprite('disc'),
  }),
  // Outer shell: comet sparks on tapered ribbons, white at the burst, then pale and slate as they droop.
  em({
    id: 'sparks_outer', sub: true, lifetime: [0.72, 0.82], size: [0.085, 0.1], maxParticles: 40, bursts: [{ time: 0, count: 36 }],
    speed: [2.1, 2.3], shape: { type: 'sphere', radius: 0.05 }, gravity: 1.4, trail: comet(0.32),
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.22, P[3], 1], [0.5, P[2], 1], [0.78, P[1], 0.8]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [0.7, 0.8], [1, 0.1]],
    render: sprite('disc'),
  }),
  // Inner shell: shorter, slower sparks in the pale band: a second ring of comets inside the first.
  em({
    id: 'sparks_inner', sub: true, lifetime: [0.5, 0.6], size: [0.07, 0.08], maxParticles: 20, bursts: [{ time: 0, count: 16 }],
    speed: [1.15, 1.3], shape: { type: 'sphere', radius: 0.04 }, gravity: 1.2, trail: comet(0.35),
    colorOverLifetime: bandsAt([[0, P[3], 0], [0.04, P[3], 1], [0.45, P[2], 1], [0.8, P[1], 0.8]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [0.7, 0.8], [1, 0.1]],
    render: sprite('disc'),
  }),
  // Crackle: small stars that appear as the shell thins and blink on and off around it, falling slowly.
  em({
    id: 'crackle', sub: true, lifetime: [1.05, 1.25], size: [0.12, 0.17], maxParticles: 28, bursts: [{ time: 0, count: 22 }],
    speed: [1.25, 1.9], shape: { type: 'sphere', radius: 0.05 }, gravity: 1.1, rotation: [0, 90],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.62, P[3], 1], [0.8, P[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.4, 0], [0.45, 1.25], [0.52, 0.2], [0.6, 1], [0.66, 0.15], [0.74, 0.85], [0.8, 0.1], [0.88, 0.6], [1, 0]],
    render: sprite('star'),
  }),
  // Burst flash: a four-point star over a darker backing star, popped past full size, gone first.
  em({
    id: 'burst_flash_back', sub: true, lifetime: 0.16, size: 1.4,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.7, P[1], 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 0.2]],
    render: sprite('star'),
  }),
  em({
    id: 'burst_flash', sub: true, lifetime: 0.16, size: 0.95,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.6, P[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 0.2]],
    render: sprite('star'),
  }),
];

export default defineEffect({
  id: 'celebration/fireworks',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: FLIGHT },
    { name: 'impact', start: FLIGHT, end: 0.7 },
    { name: 'linger', start: 0.7, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
