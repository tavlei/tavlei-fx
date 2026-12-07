// nova/knockback, toon (physical / wind; damage): the caster stamps and a fast flat ring of wind and dust shoves
// everything away, seen from above (rigView elevated). Anticipation: a dark ground disc squashes in under the caster
// and pulses (the breath before the shove). Impact: a lobed dust splat pops under the feet and shrinks fast; a flat
// ring snaps out to the damage edge (light leading band over a dark backing ring, overshoot, settle); flat gust
// crescents, thick side out, land on the front and run past it as they shrink away; dust clumps (2-4 overlapping
// puffs each, at uneven radii, with a gap on one side) are kicked up behind the front, each puff a dark outline lobe
// under a banded body with a pale highlight. Physical: grit chunks hop out and bounce, and metal sparks skid. Wind:
// small curled wisps (crescents standing up) spin off the front and rise instead. Hold: the dust rises slowly and
// steps down in value. Dissipation: the ring thins and shrinks back, the dust shrinks out last. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
type Tex = 'disc' | 'puff' | 'star' | 'streak' | 'crescent';
const R = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
const FLAT = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
/** Flat rings: ring meshes filled with a held full-alpha cell of `disc` (radii in metres), as in nova/flashbang. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order: number): Emitter['render'] => ({
  mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order,
});

const REACH = 1.25; // damage edge (m)
const DUR = 1.2;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.18 },
  { name: 'impact', start: 0.18, end: 0.4 },
  { name: 'hold', start: 0.4, end: 0.8 },
  { name: 'dissipation', start: 0.8, end: DUR },
];
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Ring: snaps out past the reach in ~0.1 s, settles, holds, shrinks back as it thins (no fade ramp). */
const RING_POP: [number, number][] = [[0, 0.06], [0.16, 1.07], [0.24, 0.97], [0.3, 1], [1, 1.04]];
/** Ring steps: [outline inner, fill inner (share of REACH), lifetime]. */
const RING_STEPS: [number, number, number][] = [[0.83, 0.87, 0.42], [0.9, 0.93, 0.52], [0.955, 0.975, 0.62]];
/** The ring leaves after the splat has popped, so the two never sit nested at the start. */
const RING_T = 0.06;

/** Gust crescents: 7 around (a gap where the dust has one too), alternating big and small, jittered so the fan is not
 * a stamped badge. */
const GUSTS = Array.from({ length: 8 }, (_, i) => ({ deg: i * 45 + 20 + (i % 3) * 6 - 6, big: i % 2 === 0 })).filter((g) => g.deg < 225 || g.deg > 285);
const GUST_LIFE = 0.3;
const GUST_SPEED = 1.1;
const CL = 0.04; // carrier life (two steps)
const GUST_SIZE: [number, number][] = [[0, 0.4], [0.15, 1.2], [0.3, 1], [0.7, 0.7], [1, 0]];

/** Dust kicked up at the front and rolling on slowly: [deg, size, delay]. Set by hand, off the camera axis, so the
 * puffs never close into a wreath. Each is set down by an unseen carrier (spec/src/bands.ts `carry`). */
/** Dust clumps (2-4 overlapping puffs each) at uneven radii, a gap on one side: [deg, reach share, size class, delay].
 * Size classes share sub emitters: 0 big, 1 mid, 2 small. */
const DUST: [deg: number, r: number, c: number, t: number][] = [
  [10, 0.9, 0, 0.05], [24, 0.8, 1, 0.07], [2, 0.74, 2, 0.09],
  [98, 0.9, 0, 0.06], [112, 0.98, 2, 0.08],
  [166, 0.84, 0, 0.05], [182, 0.94, 1, 0.07], [156, 0.7, 2, 0.1], [196, 0.76, 2, 0.11],
  [312, 0.86, 1, 0.06], [328, 0.78, 0, 0.08], [320, 0.97, 2, 0.1],
];
const DUST_SIZE = [0.64, 0.5, 0.38];
const DUST_LIFE = 0.85;
const DUST_POP: [number, number][] = [[0, 0.2], [0.08, 1.15], [0.15, 0.92], [0.22, 1], [0.6, 1.08], [0.8, 0.85], [0.92, 0.45], [1, 0]];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const phys = el === 'physical';
  const P = (gr: Gradient): Gradient => (phys ? gr : HIDDEN);
  const W = (gr: Gradient): Gradient => (phys ? HIDDEN : gr);
  return {
    pull_back: bandsAt([[0, p[0], 1]]),
    pull: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    seed: HIDDEN,
    stamp: bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.6, p[3], 1]]),
    stamp_back: bandsAt([[0, p[0], 1]]),
    // Ring: opaque bands only (no alpha fade); it thins in steps by handing over to narrower copies.
    ring_back: bandsAt([[0, p[0], 1]]),
    ring: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1]]),
    gust_back: bandsAt([[0, p[0], 1], [0.6, p[1], 1]]),
    gust: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    dust_ol: bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]]),
    dust: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.4, p[2], 1], [0.72, p[1], 1]]),
    dust_hi: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.72, p[2], 1]]),
    chunks_back: P(bandsAt([[0, p[0], 1]])),
    chunks: P(bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]])),
    sparks: P(bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 1]])),
    wisps_back: W(bandsAt([[0, p[0], 1], [0.7, p[1], 1]])),
    wisps: W(bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
  };
};

const emitters: Emitter[] = [];
const add = (...e: Emitter[]) => emitters.push(...e);

// ---- Anticipation: a pale ground disc with a hard dark outline band squashes and shrinks into the stamp.
const PULL: [number, number][] = [[0, 0.3], [0.2, 1.15], [0.35, 0.85], [0.5, 1.05], [0.7, 0.62], [0.85, 0.45], [1, 0.2]];
add(em({ id: 'pull_back', phase: 'anticipation', lifetime: 0.2, size: 1.7, sizeOverLifetime: PULL, render: FLAT('disc', -3) }));
add(em({ id: 'pull', phase: 'anticipation', lifetime: 0.2, size: 1.45, sizeOverLifetime: PULL, render: FLAT('disc', -2) }));
// ---- Impact: a white lobed stamp flash pops out to near the ring's size for 1-2 frames and shrinks back fast; then
// the ring snaps out.
const STAMP: [number, number][] = [[0, 0.35], [0.2, 1.06], [0.42, 0.88], [0.7, 0.42], [1, 0]];
add(em({ id: 'stamp_back', phase: 'impact', lifetime: 0.24, size: REACH * 1.95, rotation: 25, sizeOverLifetime: STAMP, render: FLAT('puff', -2) }));
add(em({ id: 'stamp', phase: 'impact', lifetime: 0.24, size: REACH * 1.75, rotation: 25, sizeOverLifetime: STAMP, render: FLAT('puff', -1) }));
// The ring thins to nothing in steps with its outline kept: three copies share the outer edge, each narrower and
// longer-lived than the last, so as each wider one ends the band width steps down (frames ~7-9).
RING_STEPS.forEach(([backIn, fillIn, life], k) => {
  add(em({ id: `ring_back${k}`, phase: 'impact', bursts: [{ time: RING_T, count: 1 }], lifetime: life, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP, render: flatRing(REACH * backIn, REACH * 1.05, -2) }));
  add(em({ id: `ring${k}`, phase: 'impact', bursts: [{ time: RING_T, count: 1 }], lifetime: life, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP, render: flatRing(REACH * fillIn, REACH, -1) }));
});

// ---- Impact: gust crescents are set down on the ring front as it lands (unseen carriers) and run on past it as they
// shrink, thick side out (rotation 270 - deg).
GUSTS.forEach(({ deg, big }, k) => {
  const a = rad(deg);
  const [x, z] = [Math.cos(a), Math.sin(a)];
  const s = big ? 0.64 : 0.5;
  const r = REACH * (big ? 0.97 : 0.9);
  add(em({
    id: `gust_seed${k}`, phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: RING_T + 0.05 + (k % 3) * 0.012, count: 1 }],
    velocity: carry([x * r, 0.12, z * r], CL), render: R('disc'),
    subEmitters: [`gust_back${k}`, `gust${k}`].map((emitter) => ({ trigger: 'death' as const, emitter })),
  }));
  const v: [number, number, number] = [x * GUST_SPEED, 0.2, z * GUST_SPEED];
  add(em({ id: `gust_back${k}`, sub: true, lifetime: GUST_LIFE, size: s + 0.2, velocity: v, rotation: 270 - deg, sizeOverLifetime: GUST_SIZE, render: FLAT('crescent', 1) }));
  add(em({ id: `gust${k}`, sub: true, lifetime: GUST_LIFE, size: s, velocity: [v[0], v[1] + 0.02, v[2]], rotation: 270 - deg, sizeOverLifetime: GUST_SIZE, render: FLAT('crescent', 2) }));
});

// ---- Impact: dust kicked up at the front rolls on outward (outline lobes under the bodies; highlights on top).
DUST.forEach(([deg, r, c, t], k) => {
  const a = rad(deg);
  add(em({
    id: `dust_seed${k}`, phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: RING_T + t, count: 1 }],
    velocity: carry([Math.cos(a) * REACH * r, 0.22, Math.sin(a) * REACH * r], CL), render: R('disc'),
    subEmitters: [`dust_ol${c}`, `dust${c}`, `dust_hi${c}`].map((emitter) => ({ trigger: 'death' as const, emitter })),
  }));
});
DUST_SIZE.forEach((s, c) => {
  const base = { sub: true, maxParticles: 8, lifetime: DUST_LIFE - c * 0.06, rotation: c * 41 + 10, sizeOverLifetime: DUST_POP, velocity: [0, 0.3, 0] as [number, number, number] };
  add(em({ id: `dust_ol${c}`, ...base, size: s + 0.15, render: R('puff', 3) }));
  add(em({ id: `dust${c}`, ...base, size: s, render: R('puff', 4) }));
  add(em({ id: `dust_hi${c}`, ...base, size: s * 0.45, velocity: [-0.07, 0.38, 0.03], rotation: c * 41 + 40, render: R('puff', 5) }));
});

// ---- Physical: grit chunks hop out and bounce, metal sparks skid (hidden for wind).
const CHUNK = {
  phase: 'impact' as const, lifetime: [0.55, 0.8] as [number, number], speed: [3, 4.5] as [number, number], maxParticles: 14,
  bursts: [{ time: 0.02, count: 12 }], shape: { type: 'cone' as const, angle: 70, radius: 0.2 }, gravity: 14,
  collision: { plane: 'ground' as const, bounce: 0.35, dampen: 0.4, lifetimeLoss: 0.2 }, rotation: [0, 360] as [number, number],
  sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]] as [number, number][],
};
add(em({ id: 'chunks_back', ...CHUNK, size: [0.2, 0.26], render: R('star', 6) }));
add(em({ id: 'chunks', ...CHUNK, size: [0.13, 0.18], render: R('star', 7) }));
add(em({
  id: 'sparks', phase: 'impact', lifetime: [0.2, 0.32], size: [0.09, 0.12], speed: [5, 7], maxParticles: 14,
  bursts: [{ time: 0.01, count: 10 }], shape: { type: 'cone', angle: 82, radius: 0.15 }, gravity: 10,
  collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.5 }, sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
  render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1, order: 7 },
}));

// ---- Wind: curled wisps spin off the front and rise (hidden for physical).
const WISP = {
  phase: 'impact' as const, lifetime: [0.45, 0.6] as [number, number], speed: [2, 2.6] as [number, number], maxParticles: 10,
  bursts: [{ time: 0.06, count: 6 }], shape: { type: 'cone' as const, angle: 72, radius: 0.5 }, velocity: [0, 0.9, 0] as [number, number, number],
  rotation: [0, 360] as [number, number], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 1], [0.8, 0.7], [1, 0]] as [number, number][],
};
add(em({ id: 'wisps_back', ...WISP, size: 0.42, render: R('crescent', 6) }));
add(em({ id: 'wisps', ...WISP, size: 0.32, render: R('crescent', 7) }));

/** Gradient key of an emitter id: per-direction copies share their layer's ramp. */
const keyOf = (id: string): string => (id.includes('seed') ? 'seed' : id.replace(/\d+$/, ''));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([el, p]) => {
  const L = look(p, el);
  return [el, Object.fromEntries(emitters.map((e) => {
    const g = L[keyOf(e.id)];
    if (!g) throw new Error(`nova/knockback: no gradient for ${e.id}`);
    return [e.id, g];
  }))];
}));
const BASE = ELEMENTS.physical!;

export default defineEffect({
  id: 'nova/knockback',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 7,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 20, seconds: 0.22 }], hitstop: { seconds: 0.05 } },
});
