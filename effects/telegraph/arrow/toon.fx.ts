// telegraph/arrow, toon (neutral; idle): a fat block arrow on the ground points the way a push or charge will go. The
// arrow grows out from the caster in two steps (a round tail, a broad shaft and a big triangular head, each built of a
// dark outline band, a lighter edge band and a dark slate body), then a light fill charges up the shaft in four hard
// ticks, floods the head and lights a near-white core at the tip (the brightest value) as time runs out; the head kicks
// on every tick. On the push the whole fill flashes near-white, the head lunges and a dark-rimmed ring with clean
// sparks kicks out at the tip; then the fill drops out first, the head shrinks away, the shaft and tail thin and step
// down a value, and the ring and sparks outlive the arrow, stepping down over the last frames.
//
// The shaft bands are stretched discs on a tiny drift back toward the caster (as in telegraph/line): a stretched quad
// keeps its head on the particle and grows away from the drift, so the drift speed sets the length. The head layers
// are procedural ring meshes of three segments (triangles pointing local +X, tip at r, back edge at -r/2) stood up
// toward the elevated rig camera, placed by unseen carriers (`carry`, spec/src/bands.ts). All bands keep the same
// inset, so the union of shaft, head and tail reads as one outlined arrow. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral (dark outline, slate body, steel edge, light fill, near-white core), as the shipped telegraphs. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];
/** Pale warm accent, only on the secondary push sparks and ring. */
const ACCENT = '#f0d6a0';
/** One value step below the slate body, for the outro. */
const DIM = '#1c2636';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TELEGRAPH = 1.6;
const IMPACT = 1.8;
const END = 2.35;
const STEP = 1 / 60;
const DRIFT = 0.01;
/** Shaft reaches into the head body; head centre, and the tip. */
const SHAFT = 1.5;
const HEAD_C = 1.6;
/** Band widths: outline, edge, body, fill (each inset 0.07 per side). */
const W = { back: 0.7, edge: 0.56, body: 0.42, fill: 0.28 };
/** Head triangle radii with the same inset (a triangle's edge moves r/2 when r changes). */
const R = { back: 0.95, edge: 0.81, body: 0.67, fill: 0.53, core: 0.3 };

type Spec = Pick<Emitter, 'id' | 'lifetime'> & Partial<Emitter>;
const em = (o: Spec): Emitter => ({
  phase: 'telegraph', anchor: 'source', aim: true, loop: false, maxParticles: 2, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
} as Emitter);
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true, aim: undefined });

/** Solid UVs: the opaque middle of the disc mask (square band ends, flat mesh fill). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const lane = (w: number, len: number, order?: number): Partial<Emitter> => ({
  size: w, textureSheet: FLAT, velocity: [-DRIFT, 0, 0],
  render: { mode: 'stretched', stretch: (len - w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, ...(order ? { order } : {}) },
});
/** A triangle pointing local +X, stood up toward the elevated camera; size = radius. */
const tri = (order: number): Partial<Emitter> => ({
  textureSheet: FLAT, rotation3d: [55, 0, 0],
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0, outer: 1, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
});

const CL = 0.05;
/** An unseen carrier of `phase` that fires `subs` at `x` along the arrow at `t` (s, in the phase). */
const carrier = (id: string, phase: 'telegraph' | 'impact', t: number, x: number, subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time: Math.max(0, t - CL), count: 1 }],
  velocity: carry([x, 0, 0], CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
});

/** Fill ticks (s): four up the shaft, then the head floods, then the tip core lights. */
const TICKS = [0.4, 0.6, 0.8, 1.0];
const HEAD_FILL_AT = 1.18;
const CORE_AT = 1.36;
const KICKS = [...TICKS, HEAD_FILL_AT, CORE_AT];

/** Size curve over a particle born at `born` living `life`: optional pop-in, a kick on every tick after birth, a big
 * lunge on the push, then `out` (absolute times and sizes) for the exit. */
function sol(born: number, life: number, pop: boolean, out: [number, number][], kick = 1.12): Curve {
  const u = (t: number) => Math.min(1, Math.max(0, (t - born) / life));
  const c: [number, number][] = pop ? [[0, 0.4], [u(born + 0.05), 1.35], [u(born + 0.1), 1]] : [[0, 1]];
  for (const t of KICKS) if (t > born + 0.12) c.push([u(t) - 0.001, 1], [u(t + 0.03), kick], [u(t + 0.07), 1]);
  c.push([u(TELEGRAPH) - 0.001, 1], [u(TELEGRAPH + 0.04), 1.3], [u(TELEGRAPH + 0.1), 1]);
  for (const [t, s] of out) c.push([u(t), s]);
  if (c[c.length - 1]![0] < 1) c.push([1, c[c.length - 1]![1]]);
  return c.filter((p, i) => i === 0 || p[0] > c[i - 1]![0]);
}

// Shaft growth steps `[suffix, start, length]`; each ends one step after the next one starts.
const GROW: [string, number, number][] = [['g1', 0.04, 0.8], ['g2', 0.12, 1.15], ['', 0.2, SHAFT]];
/** Everything on the arrow shrinks out in steps over the last frames and is gone by `OUT_END`. */
const OUT_END = 2.17;
const OUT: [number, number][] = [[IMPACT + 0.1, 0.8], [IMPACT + 0.25, 0.6], [OUT_END, 0.45]];
const SHAFT_LIFE = OUT_END - 0.2;
const su = (t: number) => (t - 0.2) / SHAFT_LIFE;
const SHAFT_SOL: Curve = [[0, 1.15], [0.05 / SHAFT_LIFE, 1], [su(IMPACT), 1], ...OUT.map(([t, v]) => [su(t), v] as [number, number])];
/** After the push a band steps down one value (`c` to `dim`), never by alpha. */
const fadeShaft = (c: string, dim: string): Gradient => bandsAt([[0, c, 1], [su(IMPACT + 0.1), dim, 1]]);
/** Each outer band reaches this much past the next one at the far end, so the shaft end is closed while it thins. */
const CLOSE = 0.105;
const BANDS = [['back', W.back], ['edge', W.edge], ['body', W.body]] as const;
const shaft: Emitter[] = BANDS.flatMap(([b, w], bi) => GROW.map(([suf, t, len], gi) => {
  const last = gi === GROW.length - 1;
  const life = last ? SHAFT_LIFE : GROW[gi + 1]![1] - t + STEP;
  return em({
    id: suf ? `shaft_${b}_${suf}` : `shaft_${b}`, lifetime: life, bursts: [{ time: t, count: 1 }],
    sizeOverLifetime: last ? SHAFT_SOL : [[0, 1.15], [Math.min(0.9, 0.05 / life), 1], [1, 1]], ...lane(w, len + CLOSE * (2 - bi), bi || undefined),
  });
}));

// Round tail: discs of the band widths on the caster (semicircle caps on the shaft bands).
const TAIL_LIFE = OUT_END - 0.02;
const tailSol = sol(0.02, TAIL_LIFE, true, [[IMPACT, 1], ...OUT], 1);
const tail: Emitter[] = BANDS.map(([b, w], bi) => em({
  id: `tail_${b}`, lifetime: TAIL_LIFE, bursts: [{ time: 0.02, count: 1 }], size: w, sizeOverLifetime: tailSol,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, ...(bi ? { order: bi } : {}) },
}));

// The head: lands on a carrier once the shaft is out, kicks on every tick, lunges on the push, shrinks away last.
const HEAD_AT = 0.24;
/** The head is gone before the last sheet frame. */
const HEAD_END = OUT_END;
const HEAD_LIFE = HEAD_END - HEAD_AT;
const headSol = sol(HEAD_AT, HEAD_LIFE, true, [[IMPACT, 1], ...OUT]);
const head: Emitter[] = BANDS.map(([b], bi) => asSub(em({
  id: `head_${b}`, lifetime: HEAD_LIFE, size: R[b], sizeOverLifetime: headSol, ...tri(bi),
})));

// Fill: four shaft bands of growing length, one per tick, each popping wider on its tick.
const fillLen = (i: number) => [0.36, 0.66, 0.96, 1.3][i]!;
const FILL_END = OUT_END;
const fill: Emitter[] = TICKS.map((t, i) => {
  const last = i === TICKS.length - 1;
  const life = last ? FILL_END - t : TICKS[i + 1]! - t + STEP;
  const lu = (x: number) => (x - t) / life;
  return em({
    id: `fill_${i + 1}`, lifetime: life, bursts: [{ time: t, count: 1 }],
    sizeOverLifetime: last
      ? sol(t, life, false, [[IMPACT, 1], ...OUT], 1.15).map(([u, s], k) => [u, k === 0 ? 1.4 : s] as [number, number])
      : [[0, 1.4], [lu(t + 0.04), 0.95], [lu(t + 0.08), 1], [1, 1]],
    ...lane(W.fill, fillLen(i), 3),
  });
});
// Head fill and tip core, each on its tick; they flash on the push and drop out in steps.
const HF_LIFE = OUT_END - HEAD_FILL_AT;
const CORE_LIFE = TELEGRAPH + 0.1 - CORE_AT;
const headFill = asSub(em({
  id: 'head_fill', lifetime: HF_LIFE, size: R.fill, ...tri(3),
  sizeOverLifetime: sol(HEAD_FILL_AT, HF_LIFE, true, [[IMPACT, 1], ...OUT]),
}));
const core = asSub(em({
  id: 'core', lifetime: CORE_LIFE, size: R.core, ...tri(4),
  sizeOverLifetime: sol(CORE_AT, CORE_LIFE, true, [], 1.2),
}));

/** Fill colours of a particle born at `born`: light, near-white flash on the push, then light and mid on the way out. */
const release = (p: Palette, born: number, life: number): [number, string, number][] => {
  const u = (t: number) => (t - born) / life;
  return [[0, p[3], 1], [u(TELEGRAPH), p[4], 1], [u(TELEGRAPH + 0.14), p[3], 1], [u(IMPACT + 0.16), p[2], 1]];
};

const look = (p: Palette): Record<string, Gradient> => {
  const none = bandsAt([[0, p[0], 0]]);
  const hf = (t: number) => (t - HEAD_FILL_AT) / HF_LIFE;
  const out: Record<string, Gradient> = {
    head_go: none, head_fill_go: none, core_go: none, kick_go: none,
    tail_back: bandsAt([[0, p[0], 1]]),
    tail_edge: bandsAt([[0, p[2], 1], [(IMPACT + 0.1 - 0.02) / TAIL_LIFE, p[1], 1]]),
    tail_body: bandsAt([[0, p[1], 1], [(IMPACT + 0.1 - 0.02) / TAIL_LIFE, DIM, 1]]),
    head_back: bandsAt([[0, p[0], 1]]),
    head_edge: bandsAt([[0, p[2], 1], [(IMPACT + 0.1 - HEAD_AT) / HEAD_LIFE, p[1], 1]]),
    head_body: bandsAt([[0, p[1], 1], [(IMPACT + 0.1 - HEAD_AT) / HEAD_LIFE, DIM, 1]]),
    head_fill: bandsAt(release(p, HEAD_FILL_AT, HF_LIFE)),
    core: bandsAt([[0, p[4], 1]]),
    kick_ring_back: bandsAt([[0, p[0], 1], [0.45, p[0], 1], [0.75, p[1], 1]]),
    kick_ring: bandsAt([[0, ACCENT, 1], [0.45, p[3], 1], [0.75, p[2], 1]]),
    kick: bandsAt([[0, ACCENT, 1], [0.4, p[3], 1], [0.7, p[2], 1]]),
    fill_tail: bandsAt(release(p, TICKS[0]!, FILL_TAIL_LIFE)),
  };
  for (const [suf] of GROW) for (const [b] of BANDS) {
    const [c, dim] = b === 'back' ? [p[0], p[0]] : b === 'edge' ? [p[2], p[1]] : [p[1], DIM];
    out[suf ? `shaft_${b}_${suf}` : `shaft_${b}`] = suf ? bandsAt([[0, c, 1]]) : fadeShaft(c, dim);
  }
  TICKS.forEach((t, i) => {
    const last = i === TICKS.length - 1;
    const life = last ? FILL_END - t : TICKS[i + 1]! - t + STEP;
    // Light fill; the last tick flashes near-white on the push, then steps down.
    out[`fill_${i + 1}`] = last
      ? bandsAt(release(p, t, life))
      : bandsAt([[0, p[3], 1]]);
  });
  return out;
};

// The fill's round tail follows the width of the band on top of it (the last tick's kicks and push).
const FILL_TAIL_LIFE = OUT_END - TICKS[0]!;
const fill4 = fill[TICKS.length - 1]!;
const T4 = TICKS[TICKS.length - 1]!;
const fillTailSol: Curve = [[0, 1.4], [0.04 / FILL_TAIL_LIFE, 1], [(T4 - 0.001 - TICKS[0]!) / FILL_TAIL_LIFE, 1],
  ...(fill4.sizeOverLifetime as [number, number][]).map(([u, v]) => [(T4 + u * (OUT_END - T4) - TICKS[0]!) / FILL_TAIL_LIFE, v] as [number, number])];

const RING_SOL: Curve = [[0, 0.3], [0.1, 1.3], [0.2, 1], [0.6, 1.1], [1, 1.2]];
const emitters: Emitter[] = [
  ...shaft.filter((e) => e.id.includes('back')), ...tail.slice(0, 1),
  carrier('head_go', 'telegraph', HEAD_AT, HEAD_C, ['head_back', 'head_edge', 'head_body']),
  ...head,
  ...shaft.filter((e) => e.id.includes('edge')), tail[1]!,
  ...shaft.filter((e) => e.id.includes('body')), tail[2]!,
  ...fill,
  // Round tail end of the fill (the fill bands have square ends).
  em({
    id: 'fill_tail', lifetime: FILL_TAIL_LIFE, bursts: [{ time: TICKS[0]!, count: 1 }], size: W.fill,
    sizeOverLifetime: fillTailSol,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  carrier('head_fill_go', 'telegraph', HEAD_FILL_AT, HEAD_C, ['head_fill']), headFill,
  carrier('core_go', 'telegraph', CORE_AT, HEAD_C + 0.12, ['core']), core,
  // A ring pops on the tip and chunky shards kick out of it; both outlive the arrow.
  // The tip moves back as the head shrinks: the ring sits where the tip is over the outro frames.
  carrier('kick_go', 'impact', 0.06, HEAD_C + R.back * 0.85, ['kick_ring_back', 'kick_ring', 'kick']),
  // A dark outer band under the ring, so it reads on light ground too.
  asSub(em({
    id: 'kick_ring_back', lifetime: 0.5, size: 0.95, sizeOverLifetime: RING_SOL,
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  })),
  asSub(em({
    id: 'kick_ring', lifetime: 0.5, size: 0.82, sizeOverLifetime: RING_SOL,
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  })),
  asSub(em({
    id: 'kick', lifetime: [0.44, 0.5], size: [0.32, 0.4], speed: [1.1, 1.4], maxParticles: 10, space: 'world',
    bursts: [{ time: 0, count: 8 }], shape: { type: 'circle', radius: 0.12 }, sizeOverLifetime: [[0, 0.5], [0.1, 1.25], [0.25, 1], [0.6, 0.85], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
  })),
];

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/arrow',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TELEGRAPH },
    { name: 'impact', start: TELEGRAPH, end: IMPACT },
    { name: 'dissipation', start: IMPACT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
