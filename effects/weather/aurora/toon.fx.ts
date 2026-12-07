// weather/aurora, toon (arcane, ice; idle): slow curtains of coloured light high in the sky, over the top of the view,
// behind gameplay. Two hanging curtains: a big near one and a smaller, dimmer, muted one further back and higher, offset
// to the side so the two overlap in depth. Each curtain is a row of hanging streaks (billboards of the `streak` mask turned
// head up: a round head tapering to a point below) whose tops follow a wavy top edge and whose lengths vary, so the lower edge is ragged and
// the curtain reads as light hanging down. Every streak is nested flat bands from its top, back to front: a dark outline
// shell (just bigger, so the whole curtain keeps a dark rim on a light sky), a long dark body, a narrower mid stripe
// and a short bright cap in the head on the top edge, the brightest value. Motion: each streak bobs slowly up and back down
// once per loop, and the bob starts one streak after the next along the row, so a fold travels along the top edge
// (the far curtain's fold runs the other way). In front, the element's flavour: an arcane sparkle field (twinkling
// stars) or ice snowflakes that drift down out of the curtain. Idle tier: muted colours, nothing in the play space
// below the top third of the view.
//
// Seamless loop: one loop phase. A streak lives exactly one period and is reborn at the same place on the same beat;
// at t = 0 a hidden carrier per streak drops the previous cycle's streak where it is in its bob (prewarm), so frame 1
// matches frame 12. Twinkles and flakes are steady rates. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'arcane' | 'ice';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Idle tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

/** Loop period (s). */
const P = 4;
const SRC = [0, 1, 0] as const; // rig `point`
const CL = 0.05; // carrier life

/** A curtain: `n` streaks from x0 to x1 at depth z; the top edge sits near y; `len` is the mean streak length; `amp` the bob height; `dir` which way the fold travels; `mute` lowers saturation. */
type Curtain = {
  id: string; n: number; x0: number; x1: number; y: number; z: number; len: number; amp: number; dir: 1 | -1;
  mute: number; order: number; seed: number;
};
const CURTAINS: Curtain[] = [
  { id: 'far', n: 34, x0: -1.2, x1: 2.7, y: 2.95, z: -2.5, len: 0.6, amp: 0.1, dir: -1, mute: 0.5, order: -9, seed: 2.1 },
  { id: 'near', n: 44, x0: -2.0, x1: 1.8, y: 2.3, z: -0.5, len: 0.85, amp: 0.13, dir: 1, mute: 0.15, order: -5, seed: 0.4 },
];
/** Bands of a streak, back to front: [key, size share, extra size, order offset]. A streak is the `streak` mask turned
 * head up (a round head tapering to a point below); the bands are nested streaks with their heads at the top edge, so
 * a smaller one is a narrower, shorter inner stripe: the dark outline shell, the dark body, the mid stripe, the bright
 * cap in the head (the brightest value). Billboards, so every band of every streak batches into one draw call. */
const BANDS: [key: 'shell' | 'back' | 'mid' | 'edge', share: number, extra: number, dorder: number][] = [
  ['shell', 1, 0.09, 0],
  ['back', 1, 0, 1],
  ['mid', 0.6, 0, 2],
  ['edge', 0.3, 0, 3],
];
/** The `streak` mask: its head top lies HEAD of the quad size above the quad centre, its visible length is VIS of it. */
const HEAD = 0.425;
const VIS = 0.9;
/** The shell's head sits this much above the streak's, so the outline also rims the top edge. */
const SHELL_UP = 0.02;

/** Top edge of curtain `c` at x: two slow waves. */
const topY = (c: Curtain, x: number) => c.y + 0.11 * Math.sin(2.4 * x + c.seed) + 0.06 * Math.sin(5.1 * x + 2 * c.seed);
/** Length of the streak at x: varies streak to streak, so the lower edge is ragged; shorter towards the curtain ends. */
const lenAt = (c: Curtain, x: number, u: number) =>
  c.len * (0.8 + 0.2 * Math.sin(3.1 * x + c.seed) + 0.12 * Math.sin(11.3 * x)) * (0.45 + 0.55 * Math.sin(Math.PI * u));

const still = (id: string, o: Partial<Emitter> & Pick<Emitter, 'lifetime' | 'render'>): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2, size: 1,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: HIDDEN, ...o,
});
const carrier = (id: string, at: [number, number, number], subs: string[], o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: CL, speed: 0, size: 0.01, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  velocity: carry([at[0] - SRC[0], at[1] - SRC[1], at[2] - SRC[2]], CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});

type Keyed = { e: Emitter; key: string };

/** A streak's bob: up at v0, gravity g brings it back to its start after one period (peak `amp` at P / 2). */
const bob = (c: Curtain) => ({ v0: (4 * c.amp) / P, g: (8 * c.amp) / (P * P) });

function curtain(c: Curtain): Keyed[] {
  const out: Keyed[] = [];
  const { v0, g } = bob(c);
  for (let k = 0; k < c.n; k++) {
    const u = k / (c.n - 1);
    const x = c.x0 + (c.x1 - c.x0) * u;
    const top = topY(c, x);
    const size = lenAt(c, x, u) / VIS;
    // The bob starts one streak after the next along the row: a fold travelling along the top edge.
    const beat = (0.75 * P * (c.dir > 0 ? u : 1 - u)) % P;
    // Each band is fired at its own centre so that all heads meet the top edge.
    const bands = BANDS.map(([key, share, extra, dorder]) => {
      const sz = size * share + extra;
      const y = top + (key === 'shell' ? SHELL_UP : 0) - HEAD * sz;
      return { key, sz, y, dorder, dz: key === 'shell' ? -0.01 : 0 };
    });
    const band = (b: (typeof bands)[number], id: string, o: Partial<Emitter>): Keyed => ({
      key: `${c.id}_${b.key}`,
      e: still(id, {
        lifetime: P, size: b.sz, rotation: 90, velocity: [0, v0, 0], gravity: g,
        render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: c.order + b.dorder },
        ...o,
      }),
    });
    // The steady streak: born on its beat every period, lives one period.
    bands.forEach((b) => {
      const id = `${c.id}_${b.key}_${k}`;
      out.push(band(b, id, {}));
      out.push({ e: carrier(`${id}_at`, [x, b.y, c.z + b.dz], [id], { bursts: [{ time: beat, count: 1 }] }), key: 'hidden' });
    });
    // Prewarm: the previous cycle's streak, aged a = P - beat at t = 0 (fired at t = CL), where it is in its bob.
    if (beat > CL) {
      const a = P - beat;
      const dy = v0 * a - 0.5 * g * a * a;
      const once = { loop: false, bursts: [{ time: 0, count: 1 }] };
      bands.forEach((b) => {
        const id = `${c.id}_${b.key}_${k}_pre`;
        out.push(band(b, id, { lifetime: beat + 0.02, velocity: [0, v0 - g * a, 0] }));
        out.push({ e: carrier(`${id}_at`, [x, b.y + dy, c.z + b.dz], [id], once), key: 'hidden' });
      });
    }
  }
  return out;
}

/** The element flavour, fired from a few slots over the near curtain's upper half. */
function extras(): Keyed[] {
  const c = CURTAINS[1]!;
  const out: Keyed[] = [];
  const subs = ['twinkle', 'flake'];
  for (const u of [0.15, 0.32, 0.5, 0.68, 0.85]) {
    const x = c.x0 + (c.x1 - c.x0) * u;
    const at: [number, number, number] = [x, topY(c, x) - c.len * 0.35, c.z + 0.05];
    out.push({ e: carrier(`fx${Math.round(u * 100)}`, at, subs, { bursts: [{ time: 0, count: 1 }], rate: 1.5, shape: { type: 'circle', radius: 0.25 } }), key: 'hidden' });
  }
  out.push({
    key: 'twinkle',
    e: {
      id: 'twinkle', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.5, 0.8], speed: 0, size: [0.07, 0.1],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.25 }, space: 'world', rotation: [0, 45],
      velocity: [0, 0.3, 0], colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  });
  out.push({
    key: 'flake',
    e: {
      id: 'flake', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [1.2, 1.5], speed: 0, size: [0.08, 0.11],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.25 }, space: 'world', rotation: [0, 360],
      velocity: [0, -0.25, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.85, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  });
  return out;
}

const KEYED: Keyed[] = [...CURTAINS.flatMap(curtain), ...extras()];

function look(el: El): Record<string, Gradient> {
  const p = RAMPS[el];
  const g: Record<string, Gradient> = { hidden: HIDDEN };
  for (const c of CURTAINS) {
    const near = c.id === 'near';
    g[`${c.id}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`${c.id}_back`] = bandsAt([[0, mute(p[1], c.mute), 1]]);
    g[`${c.id}_mid`] = bandsAt([[0, mute(p[2], c.mute), 1]]);
    g[`${c.id}_edge`] = bandsAt([[0, near ? p[4] : mute(p[3], c.mute), 1]]);
  }
  g.twinkle = only(el, 'arcane', bandsAt([[0, p[3], 1], [0.15, p[4], 1], [0.6, p[3], 1]]));
  g.flake = only(el, 'ice', bandsAt([[0, p[3], 1], [0.12, p[4], 1], [0.7, p[3], 1]]));
  return Object.fromEntries(KEYED.map(({ e, key }) => [e.id, g[key]!]));
}

const ELS: El[] = ['arcane', 'ice'];
const LOOKS = Object.fromEntries(ELS.map((el) => [el, look(el)])) as Record<El, Record<string, Gradient>>;

export default defineEffect({
  id: 'weather/aurora',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: LOOKS[el] }])),
  emitters: KEYED.map(({ e }) => ({ ...e, colorOverLifetime: LOOKS.arcane[e.id]! })),
});
