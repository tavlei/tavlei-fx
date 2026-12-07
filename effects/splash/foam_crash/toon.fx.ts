// splash/foam_crash, toon (water; basic): a wave crashes on rocks, seen from the side. Anticipation: a short train of
// wave lobes (a dark back lobe, a blue body, a light crest riding on top) rolls in from the left and climbs into the hit
// point. Impact: a star flash and a white foam burst blooms up the column lobe by lobe, low lobes first (white cores in a
// light blue shade band over a dark blue shell, so the foam reads on a light background); blue spray drops fan out
// up and fall. Linger: a falling sheet of streaks pours down from the top of the burst while the foam sinks, turns blue and shrinks away;
// dissipation: the last lobes and drops shrink out. Alpha-blended flat bands throughout; no additive layers.
// Positions: foam lobes, the wave and the sheet are placed by unseen carriers (spec/src/bands.ts `carry`) that fire
// shared sub emitters on death, so every outline shell is concentric with its body. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const p: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.26 },
  { name: 'impact', start: 0.26, end: 0.42 },
  { name: 'linger', start: 0.42, end: 1.15 },
  { name: 'dissipation', start: 1.15, end: 1.6 },
];
const CL = 0.05; // carrier life

const once = { anchor: 'target' as const, loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const };
type SubOpts = Omit<Emitter, 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'bursts' | 'shape' | 'space' | 'speed'> & Partial<Emitter>;
const sub = (o: SubOpts): Emitter => ({ sub: true, ...once, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o });
const bb = (texture: 'disc' | 'puff' | 'star', order: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

/** An unseen carrier born at `time` of `phase` that reaches `to` and fires `subs` there. */
const carrier = (id: string, phase: PhaseName, time: number, to: Vec3, subs: string[]): Emitter => ({
  id, phase, ...once, maxParticles: 1, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(to, CL),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bb('disc', 0),
});

// ---- Wave: three lobes roll in from the left and climb into the hit point.
const WAVE_V: Vec3 = [5.6, 1.2, 0];
const WAVE_LIFE = 0.2;
const WAVE_SIZE: [number, number][] = [[0, 0.35], [0.25, 0.9], [0.8, 1.1], [1, 0.75]];
const WAVE = ['wave_back', 'wave', 'wave_crest'];
const WAVES: [number, Vec3][] = [[0, [-1.3, 0.12, 0]], [0.04, [-1.25, 0.05, 0]], [0.08, [-1.2, 0.02, 0]]];

// ---- Foam burst: [x, y, delay after the impact start, group]; group a = big low lobes, b = smaller high lobes.
const FOAM: [number, number, number, 'a' | 'b'][] = [
  [0.0, 0.42, 0.0, 'a'], [-0.3, 0.64, 0.02, 'a'], [0.32, 0.68, 0.03, 'a'], [0.02, 0.98, 0.04, 'a'],
  [-0.42, 1.12, 0.06, 'b'], [0.44, 1.16, 0.07, 'b'], [-0.08, 1.38, 0.08, 'a'], [0.62, 1.5, 0.1, 'b'],
  [-0.64, 1.46, 0.11, 'b'], [0.3, 1.86, 0.12, 'b'], [-0.32, 1.9, 0.13, 'b'], [0.8, 1.84, 0.15, 'b'], [-0.82, 1.78, 0.16, 'b'],
];
const FOAM_LIFE = 1.12;
const FOAM_SIZE: [number, number][] = [[0, 0.2], [0.07, 1.2], [0.14, 1], [0.55, 0.95], [0.85, 0.55], [1, 0]];
const FOAM_V: Vec3 = [0, -0.2, 0];
const FOAM_G = 1.3;
const foamGroup = (g: 'a' | 'b') => [`foam_back_${g}`, `foam_shade_${g}`, `foam_${g}`];

// ---- Falling sheet: two carriers at the top of the burst, each pours a curtain of streaks.
const SHEET = ['sheet'];

const G: Record<string, Gradient> = {
  carrier: hidden,
  wave_back: bandsAt([[0, p[0], 1]]),
  wave: bandsAt([[0, p[1], 1], [0.5, p[2], 1]]),
  wave_crest: bandsAt([[0, p[3], 1]]),
  foam_back: bandsAt([[0, p[1], 1], [0.7, p[0], 1]]),
  foam_shade: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 1]]),
  foam: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 1]]),
  spray: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  sheet: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
  flash_back: bandsAt([[0, p[2], 1]]),
  flash: bandsAt([[0, p[4], 1]]),
};

const emitters: Emitter[] = [
  // Back shells (order 0): dark lobes behind the wave and every foam lobe.
  sub({ id: 'wave_back', maxParticles: 4, lifetime: WAVE_LIFE, size: 1.0, velocity: WAVE_V, sizeOverLifetime: WAVE_SIZE, render: bb('puff', 0) }),
  sub({
    id: 'foam_back_a', maxParticles: 10, lifetime: FOAM_LIFE, size: 1.02, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 0),
  }),
  sub({
    id: 'foam_back_b', maxParticles: 10, lifetime: FOAM_LIFE - 0.06, size: 0.82, rotation: 140, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 0),
  }),
  // Bodies (order 1): wave body, light blue foam lobes (the shade band) and spray drops.
  sub({ id: 'wave', maxParticles: 4, lifetime: WAVE_LIFE, size: 0.84, velocity: WAVE_V, sizeOverLifetime: WAVE_SIZE, render: bb('puff', 1) }),
  sub({
    id: 'foam_shade_a', maxParticles: 10, lifetime: FOAM_LIFE, size: 0.84, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 1),
  }),
  sub({
    id: 'foam_shade_b', maxParticles: 10, lifetime: FOAM_LIFE - 0.06, size: 0.66, rotation: 140, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 1),
  }),
  {
    // Spray: blue drops fan up and out of the hit point and fall back, stretched by speed.
    id: 'spray', phase: 'impact', ...once, maxParticles: 24, lifetime: [0.5, 0.66], speed: [2.0, 3.0], size: [0.12, 0.17],
    bursts: [{ time: 0.02, count: 18 }], shape: { type: 'cone', angle: 50, radius: 0.2 }, velocity: [0, 4.3, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.1, 1.15], [0.7, 1], [1, 0.25]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Top (order 2): white foam cores inside the shade band and the light wave crest; the flash over all (order 3).
  sub({
    id: 'foam_a', maxParticles: 10, lifetime: FOAM_LIFE, size: 0.58, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 2),
  }),
  sub({
    id: 'foam_b', maxParticles: 10, lifetime: FOAM_LIFE - 0.06, size: 0.44, rotation: 140, velocity: FOAM_V, gravity: FOAM_G,
    sizeOverLifetime: FOAM_SIZE, render: bb('puff', 2),
  }),
  // The falling sheet pours over the foam.
  sub({
    id: 'sheet', maxParticles: 28, lifetime: [0.42, 0.52], size: [0.2, 0.27], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'circle', radius: 0.5 }, velocity: [0, -1.4, 0], gravity: 6,
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.7, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  }),
  sub({ id: 'wave_crest', maxParticles: 4, lifetime: WAVE_LIFE, size: 0.42, velocity: [WAVE_V[0], WAVE_V[1] + 1.1, 0], sizeOverLifetime: WAVE_SIZE, render: bb('puff', 2) }),
  sub({ id: 'flash_back', maxParticles: 1, lifetime: 0.13, size: 1.35, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.25]], render: bb('star', 3) }),
  sub({ id: 'flash', maxParticles: 1, lifetime: 0.13, size: 1.05, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.25]], render: bb('star', 3) }),
  // Carriers.
  ...WAVES.map(([t, to], i) => carrier(`wave_carrier_${i}`, 'anticipation', t, to, WAVE)),
  carrier('flash_carrier', 'impact', 0, [-0.04, 0.42, 0], ['flash_back', 'flash']),
  ...FOAM.map(([x, y, t, g], i) => carrier(`foam_carrier_${i}`, 'impact', t, [x, y, 0], foamGroup(g))),
  carrier('sheet_carrier_0', 'linger', 0, [0.05, 1.45, 0], SHEET),
  carrier('sheet_carrier_1', 'linger', 0.12, [-0.08, 1.15, 0], SHEET),
];

const baseId = (id: string) => (/_carrier(_\d+)?$/.test(id) ? 'carrier' : id.replace(/_[ab]$/, ''));

export default defineEffect({
  id: 'splash/foam_crash',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.6,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
});
