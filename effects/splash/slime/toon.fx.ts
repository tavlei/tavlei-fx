// splash/slime, toon (nature, poison; basic): one thick gob of slime hits the ground. Anticipation: the gob falls in
// (dark outline disc, body, a gloss dot) and squashes as it lands. Impact: a small star flash, a lobed splat spreads
// on the ground with a scale pop, a goo pillar shoots up out of it and stretches thin (a stretched blob: long while
// fast, round at its top, long again as it falls back), short strands are flung up and out, and a few round globs
// arc out and drop back, each landing with a little splat. Linger: the splat lies lobed and flat while bubbles swell
// and pop on it and on the little splats. Dissipation: the splat shrinks away in steps, the last drops plop down. Basic tier: muted, small. Side
// rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The gob sits above the ground through an invisible carrier (a sub emitter is born where its carrier dies). Every glob
// is its own emitter with a fixed velocity, so its outline and body share one path.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Basic tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (r: readonly string[]) => r.map((c) => mute(c, 0.25)) as unknown as Palette;
/** taxonomy/element.yaml ramps, dark to light, muted for the basic tier. */
const RAMPS: Record<string, Palette> = {
  nature: muted(['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8']),
  poison: muted(['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0']),
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Gob drop height (m) and fall speed (m/s, no gravity: a snappy straight drop). */
const H = 0.75;
const VFALL = 6;
const CL = 0.04;
/** The carrier fires after 2 steps; the gob falls H / VFALL. */
const T = 2 / 60 + H / VFALL;
const DUR = 1.35;
const G = 11;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> => ({
  anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const flat = (texture: 'puff', order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const stretched = (stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const sub = { sub: true, phase: undefined } as const;
const hit = { phase: 'impact' } as const;

/** Globs thrown out of the splat: [vx, vy, vz, size]; each lands back after 2 vy / G. */
const GLOBS: [number, number, number, number][] = [
  [-1.15, 3.4, 0.2, 0.17], [1.0, 3.9, -0.15, 0.15], [-0.45, 4.4, -0.3, 0.12], [0.55, 3.0, 0.35, 0.14], [1.5, 2.6, 0.1, 0.11],
];
const globLife = (vy: number) => (2 * vy) / G;
const globSize: Curve = [[0, 0.4], [0.12, 1.2], [0.3, 1], [1, 0.85]];
/** The splat on the ground: pops out wide, settles, then shrinks away in steps. */
const SPLAT_LIFE = DUR - T - 0.02;
const splatSize: Curve = [[0, 0.2], [0.06, 1.15], [0.12, 0.95], [0.18, 1], [0.6, 0.95], [0.68, 0.72], [0.8, 0.5], [0.9, 0.28], [1, 0.1]];

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Splat: a lobed pool with a darker rim and a pale sheen, under everything.
  em({ id: 'splat_rim', ...hit, lifetime: SPLAT_LIFE, size: 1.25, rotation: 20, sizeOverLifetime: splatSize, render: flat('puff', -1) }),
  em({ id: 'splat', ...hit, lifetime: SPLAT_LIFE, size: 1.08, rotation: 20, sizeOverLifetime: splatSize, render: flat('puff', -1) }),
  em({ id: 'splat_sheen', ...hit, lifetime: SPLAT_LIFE, size: 0.46, rotation: 50, sizeOverLifetime: splatSize, render: flat('puff', -1) }),
  // Carrier: lifts the gob to the drop height.
  em({
    id: 'carrier', phase: 'anticipation', lifetime: CL, size: 0.01, velocity: carry([0, H, 0], CL),
    subEmitters: deathOf('gob_rim', 'gob', 'gob_gloss'), render: sprite('disc'),
  }),
  // The gob: falls straight in, squashed wide on the last frames.
  ...([['gob_rim', 0.4, 0], ['gob', 0.32, 0], ['gob_gloss', 0.09, 1]] as const).map(([id, size, order]) =>
    em({ id, ...sub, lifetime: H / VFALL, size, velocity: id === 'gob_gloss' ? [0.0, -VFALL, 0] : [0, -VFALL, 0],
      sizeOverLifetime: [[0, 0.6], [0.4, 1], [0.8, 1.05], [1, 1.2]], render: sprite('disc', order) })),
  // Pillar: a goo column pops up out of the splat and falls back (stretched by its speed: long, round at the top, long).
  em({ id: 'pillar', ...hit, lifetime: 0.62, size: 0.26, velocity: [0, 3.4, 0], gravity: G, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.35, 1], [0.85, 0.8], [1, 0.4]], render: stretched(0.11) }),
  em({ id: 'pillar_core', ...hit, lifetime: 0.62, size: 0.12, velocity: [0, 3.4, 0], gravity: G, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.35, 1], [0.85, 0.8], [1, 0.4]], render: stretched(0.08) }),
  // Strands: thin goo flung up and out, long while fast.
  em({
    id: 'strands', ...hit, lifetime: [0.3, 0.36], size: [0.06, 0.08], speed: [1.6, 2.4], velocity: [0, 2.2, 0], gravity: G, maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'cone', angle: 55, radius: 0.12 },
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.9], [1, 0.2]], render: stretched(0.09),
  }),
  // Globs: round drops (outline under body) arcing out and dropping back, each landing with a plop.
  ...GLOBS.flatMap(([vx, vy, vz, size], i) => ([['_rim', 1.3, 0], ['', 1, 1]] as const).map(([suf, k, order]) => em({
    id: `glob${i}${suf}`, ...hit, lifetime: globLife(vy), size: size * k, velocity: [vx, vy, vz], gravity: G,
    bursts: [{ time: 0.03, count: 1 }], sizeOverLifetime: globSize, render: sprite('disc', order),
    ...(suf === '' ? { subEmitters: deathOf('plop', ...(i % 2 ? [] : ['plop_bubble'])) } : {}),
  }))),
  em({ id: 'plop', ...sub, maxParticles: 8, lifetime: 0.3, size: 0.32, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.4, 1], [0.7, 0.6], [1, 0.1]], render: flat('puff', -1) }),
  // Bubbles: swell and pop in the middle of the splat and on the plops where the globs land.
  em({
    id: 'bubbles', phase: 'linger', lifetime: [0.3, 0.38], size: [0.1, 0.14], maxParticles: 6,
    bursts: [{ time: 0, count: 1 }, { time: 0.16, count: 1 }, { time: 0.34, count: 1 }],
    velocity: [0, 0.12, 0], sizeOverLifetime: [[0, 0], [0.5, 0.9], [0.7, 1.05], [0.8, 1.35], [0.9, 0.5], [1, 0]], render: sprite('ring_hard', 2),
  }),
  em({
    id: 'plop_bubble', ...sub, maxParticles: 8, lifetime: 0.32, size: 0.09, bursts: [{ time: 0.06, count: 1 }],
    velocity: [0, 0.1, 0], sizeOverLifetime: [[0, 0], [0.5, 0.9], [0.7, 1.05], [0.8, 1.35], [0.9, 0.5], [1, 0]], render: sprite('ring_hard', 2),
  }),
  // Contact flash: a small pale star, one or two frames, the brightest moment.
  em({ id: 'flash_back', ...hit, lifetime: 0.1, size: 0.62, velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]], render: sprite('star', 3) }),
  em({ id: 'flash', ...hit, lifetime: 0.1, size: 0.45, velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]], render: sprite('star', 3) }),
];

const look = (p: Palette): Record<string, Gradient> => {
  const ol = p[1];
  const g: Record<string, Gradient> = {
    splat_rim: bandsAt([[0, ol, 1], [0.8, ol, 0.8]]),
    splat: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.8, p[2], 0.8]]),
    splat_sheen: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.8, p[3], 0.7]]),
    carrier: bandsAt([[0, p[2], 0]]),
    gob_rim: bandsAt([[0, ol, 1]]),
    gob: bandsAt([[0, p[2], 1]]),
    gob_gloss: bandsAt([[0, p[4], 1]]),
    pillar: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
    pillar_core: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.7, p[2], 1]]),
    strands: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]),
    plop: bandsAt([[0, p[2], 1], [0.5, p[1], 0.8]]),
    bubbles: bandsAt([[0, p[3], 1], [0.8, p[4], 1]]),
    plop_bubble: bandsAt([[0, p[3], 1], [0.8, p[4], 1]]),
    flash_back: bandsAt([[0, p[2], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
  GLOBS.forEach((_, i) => {
    g[`glob${i}_rim`] = bandsAt([[0, ol, 1]]);
    g[`glob${i}`] = bandsAt([[0, p[3], 1], [0.2, p[2], 1]]);
  });
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.nature!;

export default defineEffect({
  id: 'splash/slime',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: T + 0.15 },
    { name: 'linger', start: T + 0.15, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
