// status/radiation, toon (poison; basic): a radiation damage-over-time on a unit. Intro: a hot core pops in at the chest
// past full size and settles inside a faint sickly glow. Loop: the core holds in hard bands (dark green outline, muted
// green, pale lime, a near-white heart: the brightest value), inside two faint banded glow discs edged by a thin dark
// green rim; on each beat a pale ring pulses out from the core over a dark ring a size up and thins away in steps, the
// heart flicks brighter, and slow motes drift up and out (a pale dot on a dark outline dot). Proc (each damage tick): a
// green pulse: the heart flashes past full size, a wide ring pair snaps out and pale sparks spray. Outro: the core and
// the glow shrink away in steps. Alpha-blended flat bands with dark outer bands, so it reads on light and dark
// backgrounds; the glow stays low opacity. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml poison ramp, dark to light; the outline lifted off near-black, the middle bands muted. */
const P = ['#2a4a10', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.3) : c)) as
  [string, string, string, string, string];

/** The sickly glow: a murky olive outer band and a duller lime inner band, half see-through. Olive rather than a bright
 * tint, so the glow reads as a halo on the light background too (a bright tint vanishes there). */
const GLOW = ['#5e7a34', '#8aa84a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a = 1): Gradient => bandsAt([[0, color, a]]);
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const INTRO = 0.3;
const BEAT = 1.0;
const LOOP_END = INTRO + 2 * BEAT;
const END = LOOP_END + 0.55;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'puff' | 'disc' | 'ring_hard' | 'star', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('puff', 0), ...o,
});

const CHEST: Vec3 = [0, 0.3, 0.15];

// ---- Core and glow: held identical short copies in the loop (no seam), a pop-in copy in the intro, a shrink in the outro.
type Mode = 'in' | 'hold' | 'out';
const MODES: Mode[] = ['in', 'hold', 'out'];
const LIFE: Record<Mode, number> = { in: INTRO + 0.02, hold: 0.1, out: END - LOOP_END - SEED - 0.02 };
const POP: Curve = [[0, 0], [0.35, 1.3], [0.55, 0.88], [0.75, 1.04], [0.9, 1], [1, 1]];
const SHRINK: Curve = [[0, 1], [0.15, 1.08], [0.35, 0.8], [0.55, 0.55], [0.75, 0.3], [1, 0]];
/** [part, size, colour, alpha, texture, order]: glow discs and rim under the core bands. */
const CORE_BANDS = [
  ['haze', 1.4, GLOW[0], 0.35, 'disc', -2],
  ['haze_in', 0.86, GLOW[1], 0.35, 'disc', -1],
  ['ol', 0.46, P[0], 1, 'disc', 1],
  ['mid', 0.38, P[2], 1, 'disc', 2],
  ['lime', 0.27, P[3], 1, 'disc', 3],
  ['heart', 0.14, P[4], 1, 'disc', 4],
] as const;
const coreBands = (m: Mode): Emitter[] => CORE_BANDS.map(([part, size, color, a, tex, order]) => em({
  id: `core_${part}_${m}`, sub: true, lifetime: LIFE[m], size, maxParticles: m === 'hold' ? 3 : 1, bursts: [{ time: 0, count: 1 }],
  colorOverLifetime: m === 'in' && a === 1 && part !== 'ol' ? bandsAt([[0, P[4], 1], [0.4, color, 1]]) : flatC(color, a),
  sizeOverLifetime: m === 'in' ? POP : m === 'out' ? SHRINK : undefined, render: bill(tex, order),
}));
const coreSeeds: Emitter[] = MODES.map((m) => carrier(`core_seed_${m}`, CHEST, CORE_BANDS.map(([p]) => `core_${p}_${m}`), m === 'hold'
  ? { phase: 'loop', loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3 }
  : { phase: m === 'in' ? 'intro' : 'outro', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }));

// ---- The beat: a ring pair pulses out from the core and the heart flicks brighter, once per beat.
/** A held full-alpha cell of `disc`: a flat solid fill for the thin ring meshes (a `ring_hard` sprite is a thick band). */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const thinRing = (inner: number, outer: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
/** A thin pale ring over a dark ring band that frames it on both sides; both face the camera. */
const ringPair = (tag: string, size: number, life: number, curve: Curve, order: number): Emitter[] => [
  em({
    id: `${tag}_back`, sub: true, lifetime: life, size, maxParticles: 2, bursts: [{ time: 0, count: 1 }], rotation3d: [90, 0, 0], textureSheet: SOLID,
    colorOverLifetime: bandsAt([[0, P[0], 1], [0.55, P[0], 0.6], [0.78, P[0], 0.25]]), sizeOverLifetime: curve,
    render: thinRing(0.455, 0.5, order),
  }),
  em({
    id: tag, sub: true, lifetime: life, size, maxParticles: 2, bursts: [{ time: 0, count: 1 }], rotation3d: [90, 0, 0], textureSheet: SOLID,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.2, P[3], 1], [0.55, P[3], 0.6], [0.78, P[2], 0.25]]), sizeOverLifetime: curve,
    render: thinRing(0.467, 0.488, order + 1),
  }),
];
const PULSE: Curve = [[0, 0.25], [0.3, 0.75], [1, 1]];
const beat: Emitter[] = [
  ...ringPair('pulse', 1.6, 0.7, PULSE, 5),
  em({
    id: 'flick', sub: true, lifetime: 0.22, size: 0.2, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: flatC(P[4]), sizeOverLifetime: [[0, 0.7], [0.25, 1.3], [0.55, 1], [1, 0.7]], render: bill('disc', 7),
  }),
];
const beatSeed = carrier('beat_seed', CHEST, beat.map((e) => e.id), {
  phase: 'loop', loop: true, bursts: [{ time: 0.1, count: 1 }, { time: 0.1 + BEAT, count: 1 }], maxParticles: 2,
});

// ---- Motes: an unseen seed round the body fires a dark outline dot and a pale dot over it with one fixed slow drift
// per set, so the two stay one mote. Four drift sets; they pop in and shrink away.
const MOTE_V: Vec3[] = [[0.16, 0.22, 0], [-0.18, 0.18, 0], [0.06, 0.3, 0.1], [-0.08, 0.26, 0.1]];
const MOTE_SIZE: Curve = [[0, 0], [0.1, 1.3], [0.2, 1], [0.7, 1], [0.85, 0.6], [1, 0]];
const motes: Emitter[] = MOTE_V.flatMap((v, k) => [
  em({
    id: `mote_seed${k}`, phase: 'loop', loop: true, lifetime: 0.1, size: 0.01, maxParticles: 3, rate: 1.5,
    bursts: [{ time: 0.15 * k, count: 2 }], shape: { type: 'sphere', radius: 0.55 }, colorOverLifetime: hidden,
    subEmitters: [{ trigger: 'birth', emitter: `mote${k}_ol` }, { trigger: 'birth', emitter: `mote${k}` }], render: bill('puff', 0),
  }),
  em({
    id: `mote${k}_ol`, sub: true, lifetime: 1.8, size: 0.12, maxParticles: 6, bursts: [{ time: 0, count: 1 }],
    velocity: v, colorOverLifetime: flatC(P[0]), sizeOverLifetime: MOTE_SIZE, render: bill('disc', 5),
  }),
  em({
    id: `mote${k}`, sub: true, lifetime: 1.8, size: 0.075, maxParticles: 6, bursts: [{ time: 0, count: 1 }],
    velocity: v, colorOverLifetime: bandsAt([[0, P[4], 1], [0.25, P[3], 1]]), sizeOverLifetime: MOTE_SIZE, render: bill('disc', 6),
  }),
]);

// ---- Proc (each tick): the green pulse.
const tick: Emitter[] = [
  ...ringPair('tick_ring', 2.5, 0.45, [[0, 0.2], [0.3, 0.85], [1, 1.05]], 5),
  em({
    id: 'tick_flash_back', sub: true, lifetime: 0.22, size: 0.78, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 45,
    colorOverLifetime: flatC(P[0]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.8], [1, 0]], render: bill('star', 7),
  }),
  em({
    id: 'tick_flash', sub: true, lifetime: 0.22, size: 0.6, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 45,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.8], [1, 0]], render: bill('star', 8),
  }),
  em({
    id: 'tick_sparks', sub: true, lifetime: [0.35, 0.45], size: [0.08, 0.1], maxParticles: 10, bursts: [{ time: 0, count: 8 }],
    speed: [1.6, 2.2], shape: { type: 'sphere', radius: 0.12 }, rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.4, P[3], 1]]), sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.3, 1], [0.8, 0.7], [1, 0]],
    render: bill('star', 8),
  }),
];

const emitters: Emitter[] = [
  ...coreSeeds,
  ...MODES.flatMap(coreBands),
  carrier('tick_seed', CHEST, tick.map((e) => e.id), { phase: 'proc', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }),
  beatSeed,
  ...motes,
  ...beat,
  ...tick,
];

export default defineEffect({
  id: 'status/radiation',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: {} } },
  emitters,
});
