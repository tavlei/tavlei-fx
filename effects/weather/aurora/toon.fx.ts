// weather/aurora, toon (arcane, ice; idle): slow curtains of coloured light high in the sky, over the top of the view,
// behind gameplay. Two hanging ribbon curtains: a big near one and a smaller, muted one further back and higher, offset
// so the two fold over each other. Each curtain is one continuous ribbon (a shallow arc that tapers to points at both
// ends) built from opaque flat-colour bands that share its lower edge, back to front: a dark outline band that shows
// just under the lower edge (it keeps the bright edge readable on a light sky), a tall dark back band, a mid band, and
// a thin bright edge band on the lower edge, the brightest value. A ragged fringe of vertical streaks of two heights
// rises off the top edge, so the silhouette reads as a hanging curtain, and a few pale rays shimmer over the mid band.
// In front, the element's flavour: an arcane sparkle field (twinkling stars) or ice snowflakes that drift down out of
// the curtain. Idle tier: muted colours, nothing in the play space below the top third of the view.
//
// Seamless loop: the curtain bands and the fringe hold one particle per loop period (born at the loop start, living
// the period plus the outro, so the next one is born under it at the same place); the intro holds the same shapes from
// the first frame. Rays and flavour are steady rates with whole counts per loop period. Numbers are art, tuned by eye
// on the factory renders; none is a target.
//
// The curtains sit where invisible carriers die (`carry`): a carrier per curtain at the ribbon arc's centre, and one per
// fringe streak at its foot on the top edge.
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

const INTRO = 0.6;
const P = 4; // loop period
const LOOP_END = INTRO + P;
const OUTRO = 0.3;
const END = LOOP_END + OUTRO;
const SRC = [0, 1, 0] as const; // rig `point`
const CL = 0.05; // carrier life
/** One solid colour: a fixed cell of the `disc` sheet. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** A curtain: the ribbon is a crescent of radius `r` over `arc` degrees hanging as a smile, its lowest point at
 * (`x`, `y`, `z`); `h` is the band height at the middle. `mute` lowers the saturation of the far curtain. */
type Curtain = { id: string; x: number; y: number; z: number; r: number; arc: number; h: number; mute: number; order: number };
const CURTAINS: Curtain[] = [
  { id: 'far', x: 0.7, y: 1.95, z: -2.5, r: 5.5, arc: 30, h: 0.5, mute: 0.45, order: -9 },
  { id: 'near', x: -0.3, y: 1.5, z: -0.5, r: 6.5, arc: 34, h: 0.72, mute: 0.15, order: -5 },
];
/** The crescent lies in XZ centred on +X; stood up and turned so it hangs as a smile under its centre. */
const HANG: [number, number, number] = [-90, 90, 0];

/** Bands of one curtain, back to front: [key, outer radius offset, height share, order offset]. */
const BANDS: [key: 'shell' | 'back' | 'mid' | 'edge', dr: number, h: number, dorder: number][] = [
  ['shell', 0.05, 0.22, 0],
  ['back', 0, 1, 1],
  ['mid', 0, 0.5, 2],
  ['edge', 0, 0.12, 3],
];

const still = (id: string, phase: 'intro' | 'loop', o: Partial<Emitter> & Pick<Emitter, 'size' | 'render'>): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2, lifetime: phase === 'intro' ? INTRO + 0.02 : P + OUTRO,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: HIDDEN, ...o,
});
const carrier = (id: string, phase: 'intro' | 'loop', at: [number, number, number], subs: string[], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 8, lifetime: CL, speed: 0, size: 0.01, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  velocity: carry([at[0] - SRC[0], at[1] - SRC[1], at[2] - SRC[2]], CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});

/** Top edge of a curtain's back band at share `u` (0..1) along the ribbon: [x, y]. */
function topAt(c: Curtain, u: number): [number, number] {
  const a = (c.arc * Math.PI) / 180;
  const th = -a / 2 + a * u;
  const rIn = c.r - c.h * Math.sin(Math.PI * u);
  return [c.x + rIn * Math.sin(th), c.y + c.r - rIn * Math.cos(th)];
}

/** Fringe: vertical streaks of two heights standing on the top edge (heads just inside the band, tails up). */
const FRINGE_N = 13;
const DRIFT = 0.002;

type Keyed = { e: Emitter; key: string };

function curtain(c: Curtain): Keyed[] {
  const out: Keyed[] = [];
  const centre: [number, number, number] = [c.x, c.y + c.r, c.z];
  for (const phase of ['intro', 'loop'] as const) {
    const ids = BANDS.map(([key]) => `${c.id}_${key}_${phase}`);
    out.push({ e: carrier(`${c.id}_${phase}`, phase, centre, ids), key: 'hidden' });
    BANDS.forEach(([key, dr, h, dorder], i) => out.push({
      key: `${c.id}_${key}`,
      e: still(ids[i]!, phase, {
        size: 1, rotation3d: HANG, textureSheet: FLAT,
        render: {
          mode: 'mesh', mesh: { procedural: 'crescent', radius: c.r + dr, width: c.h * h + dr, arc: c.arc + (dr > 0 ? 0.6 : 0), segments: 64 },
          texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: c.order + dorder,
        },
      }),
    }));
    // The fringe: streaks along the top edge, alternating tall and short, skipping the thin tips.
    for (let k = 0; k < FRINGE_N; k++) {
      const u = 0.12 + (0.76 * k) / (FRINGE_N - 1);
      const [x, y] = topAt(c, u);
      const len = c.h * (k % 2 ? 0.22 : 0.42) * Math.sin(Math.PI * u);
      const id = `${c.id}_fr${k}_${phase}`;
      out.push({ e: carrier(`${id}_seed`, phase, [x, y - 0.05, c.z + 0.01], [id]), key: 'hidden' });
      out.push({
        key: `${c.id}_back`,
        e: still(id, phase, {
          size: 0.09 * (c.h / 0.8), velocity: [0, -DRIFT, 0], sizeOverLifetime: [[0, 1], [1, 1]],
          render: { mode: 'stretched', stretch: (len + 0.05) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, order: c.order + 1 },
        }),
      });
    }
  }
  return out;
}

/** Shimmer rays over the near curtain's mid band, and the element flavour, fired from a few slots on the ribbon. */
function extras(): Keyed[] {
  const c = CURTAINS[1]!;
  const out: Keyed[] = [];
  const subs = ['ray', 'twinkle', 'flake'];
  for (const u of [0.2, 0.35, 0.5, 0.65, 0.8]) {
    const [x, yTop] = topAt(c, u);
    const at: [number, number, number] = [x, yTop - c.h * 0.35 * Math.sin(Math.PI * u), c.z + 0.05];
    const shape = { type: 'circle' as const, radius: 0.25 };
    out.push({ e: carrier(`fx${Math.round(u * 100)}_in`, 'intro', at, subs, { bursts: [{ time: 0, count: 1 }, { time: 0.3, count: 1 }], rate: 2, shape }), key: 'hidden' });
    out.push({ e: carrier(`fx${Math.round(u * 100)}`, 'loop', at, subs, { bursts: [], rate: 2, shape }), key: 'hidden' });
  }
  out.push({
    key: 'ray',
    e: {
      id: 'ray', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.7, 0.9], speed: 0, size: 0.045, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, -0.1, 0],
      colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.3, 1], [0.75, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.3 / 0.1, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
    },
  });
  out.push({
    key: 'twinkle',
    e: {
      id: 'twinkle', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.5, 0.8], speed: 0, size: [0.07, 0.1],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [0, 45],
      velocity: [0, 0.4, 0], colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  });
  out.push({
    key: 'flake',
    e: {
      id: 'flake', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [1.2, 1.5], speed: 0, size: [0.08, 0.11],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [0, 360],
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
    g[`${c.id}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`${c.id}_back`] = bandsAt([[0, mute(p[1], c.mute), 1]]);
    g[`${c.id}_mid`] = bandsAt([[0, mute(p[2], c.mute), 1]]);
    g[`${c.id}_edge`] = bandsAt([[0, c.id === 'near' ? p[4] : mute(p[3], c.mute), 1]]);
  }
  g.ray = bandsAt([[0, p[3], 0.5], [0.15, p[3], 1], [0.7, p[3], 0.5]]);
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
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: LOOKS[el] }])),
  emitters: KEYED.map(({ e }) => ({ ...e, colorOverLifetime: LOOKS.arcane[e.id]! })),
});
