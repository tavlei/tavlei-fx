// splash/mud, toon (earth): one heavy glob of mud. Anticipation: a fat brown glob (dark outline band, a pale gloss
// dot) drops from above. Impact: a small tan star flash at the contact (the one near-white beat), the glob squashes
// into a lobed splat crown that bulges out low and slumps, chunky drops are thrown up and out and fall back hard (they
// bounce once), a few dark grit chips fly, and a low ring of dust puffs rolls out. Linger: a flat lobed wet stain with
// a darker rim and a glossy middle that shrinks away last. Basic tier: small, muted. The glob reaches the drop height
// through an invisible carrier (a sub emitter is born where its carrier dies). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a short fade-out instead of a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}

/** Drop height (m), fall acceleration (m/s^2); the glob lives exactly its fall, so it dies on the ground. */
const H = 1.0;
const G = 24;
const FALL = Math.sqrt((2 * H) / G);
const CARRY = 0.02;
const T = CARRY + FALL; // impact time

const look = (p: Palette): Record<string, Gradient> => ({
  carrier: bandsAt([[0, p[2], 0]]),
  carrier_gloss: bandsAt([[0, p[2], 0]]),
  stain_rim: bandsFade([[0, p[0], 1], [0.6, p[0], 0.95], [0.85, p[0], 0.75]]),
  stain: bandsFade([[0, p[1], 1], [0.6, p[1], 0.85], [0.85, p[1], 0.55]]),
  stain_gloss: bandsFade([[0, p[3], 0.9], [0.35, p[2], 0.8], [0.7, p[2], 0.5]]),
  dust: bandsFade([[0, p[3], 0.9], [0.35, p[2], 0.75], [0.7, p[2], 0.5]]),
  glob_rim: bandsAt([[0, p[0], 1]]),
  glob: bandsAt([[0, p[1], 1]]),
  glob_gloss: bandsAt([[0, p[3], 1]]),
  crown_rim: bandsAt([[0, p[0], 1], [0.6, p[0], 0.85]]),
  crown: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.5, p[1], 1]]),
  chunks: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.5, p[1], 1]]),
  grit: bandsAt([[0, p[0], 1], [0.7, p[0], 0.7]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const sub = { sub: true, phase: undefined } as const;
const hit = { phase: 'impact' } as const;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const sprite = (texture: 'disc' | 'puff' | 'star', order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const tear = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 });
const flat = (texture: 'disc' | 'puff') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order: -1 });

const fall = { lifetime: FALL, gravity: G, sizeOverLifetime: [[0, 0.85], [0.4, 1], [1, 1.05]] as [number, number][] };
/** The splat crown: pops wide and low, slumps and shrinks. */
const SLUMP: [number, number][] = [[0, 0.4], [0.12, 1.25], [0.3, 1], [0.7, 0.8], [1, 0]];
const STAIN: [number, number][] = [[0, 0.3], [0.08, 1.12], [0.2, 1], [0.8, 0.9], [1, 0.55]];
const CHUNKS = {
  lifetime: [0.55, 0.65] as [number, number], speed: [1.5, 2.1] as [number, number], velocity: [0, 3.2, 0] as [number, number, number],
  gravity: 14, maxParticles: 10, bursts: [{ time: 0.01, count: 7 }], shape: { type: 'circle' as const, radius: 0.12 },
  collision: { plane: 'ground' as const, bounce: 0.25, dampen: 0.7, lifetimeLoss: 0.2 },
  sizeOverLifetime: [[0, 0.5], [0.1, 1.15], [0.6, 1], [1, 0.3]] as [number, number][],
};

// Draw order: the stain under everything (order -1), gloss over the glob (order 1); else emitter order, outline
// bands before their fills.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Stain: a flat lobed splat that spreads with the hit, the dark rim behind, a glossy middle; shrinks away last.
  em({ id: 'stain_rim', ...hit, lifetime: 0.9, size: 1.2, rotation: 15, sizeOverLifetime: STAIN, render: flat('puff') }),
  em({ id: 'stain', ...hit, lifetime: 0.9, size: 1.05, rotation: 15, sizeOverLifetime: STAIN, render: flat('puff') }),
  em({ id: 'stain_gloss', ...hit, lifetime: 0.8, size: 0.42, rotation: 50, bursts: [{ time: 0.05, count: 1 }], sizeOverLifetime: STAIN, render: flat('puff') }),
  // Carriers: invisible, they lift the glob and its gloss to the drop height.
  em({ id: 'carrier', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, H / CARRY, 0], subEmitters: deathOf('glob_rim', 'glob'), render: sprite('disc') }),
  em({ id: 'carrier_gloss', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, (H + 0.07) / CARRY, 0], subEmitters: deathOf('glob_gloss'), render: sprite('disc') }),
  // The glob: a fat round drop, outline band behind, a pale gloss dot over it.
  em({ id: 'glob_rim', ...sub, ...fall, size: 0.42, render: sprite('disc') }),
  em({ id: 'glob', ...sub, ...fall, size: 0.34, render: sprite('disc') }),
  em({ id: 'glob_gloss', ...sub, ...fall, size: 0.09, render: sprite('disc', 1) }),
  // Dust: a low ring of puffs rolled out by the hit.
  em({
    id: 'dust', ...hit, lifetime: [0.5, 0.65], size: [0.2, 0.28], speed: [0.9, 1.3], velocity: [0, 0.25, 0], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'circle', radius: 0.25 }, rotation: [0, 360],
    noise: { strength: 0.1, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.15], [1, 0.2]], render: sprite('puff'),
  }),
  // Crown: the glob squashes into a wide lobed splat that slumps.
  em({ id: 'crown_rim', ...hit, lifetime: 0.4, size: 0.78, rotation: 10, velocity: [0, 0.15, 0], sizeOverLifetime: SLUMP, render: sprite('puff') }),
  em({ id: 'crown', ...hit, lifetime: 0.38, size: 0.66, rotation: 10, velocity: [0, 0.15, 0], sizeOverLifetime: SLUMP, render: sprite('puff') }),
  // Chunky drops: thrown up and out, heavy, a single bounce.
  em({ id: 'chunks', ...hit, ...CHUNKS, size: [0.12, 0.17], render: tear(0.02) }),
  // Grit: a few dark chips fly flatter and further.
  em({
    id: 'grit', ...hit, lifetime: [0.4, 0.5], size: [0.06, 0.08], speed: [1.6, 2.4], velocity: [0, 1.6, 0], gravity: 12, maxParticles: 8,
    bursts: [{ time: 0.01, count: 6 }], shape: { type: 'circle', radius: 0.1 }, rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: sprite('star'),
  }),
  // Contact flash: a small tan star, the brightest moment.
  em({ id: 'flash', ...hit, lifetime: 0.11, size: 0.55, rotation: 20, velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]], render: sprite('star', 1) }),
];

const G0 = look(EARTH);

export default defineEffect({
  id: 'splash/mud',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.25,
  seed: 2,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: T + 0.12 },
    { name: 'linger', start: T + 0.12, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.25 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G0[e.id]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G0[e.id]! }) as Emitter),
  rigView: 'elevated',
});
