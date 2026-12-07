// weather/aurora, toon (arcane, ice; idle): slow ribbons of coloured light high in the sky, over the top of the view,
// behind gameplay. Two long horizontal ribbons: a near one across the view and a longer, thinner, darker one further
// back, higher on screen and tilted the other way, across the full width. A ribbon is a soft sheet of light: its lower edge is a thin bright band
// (the brightest value), over it a mid band, and on top a dark band, so the sheet fades upward; every band narrows to
// a point at both ends of a fold, so the ribbon ends fade by shrinking width, not alpha. The near ribbon is one long base
// fold with a row of shorter overlapping folds on top (crescent meshes: one smooth arc for the lower edge, a soft swell
// for the top); each top fold rises and sinks on a slow sine a quarter period after its left neighbour, so a wave runs sideways along the ribbon and the
// folds slide over each other. The back ribbon sways against it. One sparse star emitter twinkles over the ribbons.
// Idle tier: muted colours, nothing below the top third of the view.
//
// Seamless loop, no prewarm: every fold lives exactly one period and is reborn on the same spot on the same beat (an
// unseen carrier per fold flies there each period and fires it), and every size curve ends where it starts, so frame 1
// matches frame 12. A fold's mesh hangs from a centre high above it, so its size curve moves it up and down. Numbers
// are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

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
/** Mixes two colours, `k` of the way from `a` to `b`. */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

/** Loop period (s): slow, so the travelling wave reads as drift, not flicker. */
const P = 6;
const SRC = [0, 1, 0] as const; // rig `point`
const CL = 0.034; // carrier life: two steps

/** Periodic size curve: 1 + m sin(2 pi (u + phase)), sampled in 12 steps (ends equal). */
const pulse = (m: number, phase: number): Curve =>
  Array.from({ length: 13 }, (_, i): [number, number] => [i / 12, 1 + m * Math.sin(2 * Math.PI * (i / 12 + phase))]);

type Keyed = { e: Emitter; key: string };
const out: Keyed[] = [];
const push = (key: string, e: Emitter) => (out.push({ key, e }), e);

/** Unseen carrier: flies from the rig point to `to` each period and fires `subs` there. */
function carrier(id: string, to: [number, number, number], subs: string[]): void {
  push('hidden', {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: CL, speed: 0, size: 0.01, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    velocity: carry([to[0] - SRC[0], to[1] - SRC[1], to[2] - SRC[2]], CL), colorOverLifetime: HIDDEN,
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
}

const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
/** One band of a fold: a crescent mesh stood up facing the camera with its arc hanging below the particle (the centre
 * of its circle): the lower edge is the circle (`radius` from the centre), the upper edge swells up to `width` in the
 * middle and meets it at both tips. rotation3d (XYZ): y 90 turns the arc from +X to -Z, x -90 stands it up, arc down;
 * `90 - tilt` on y instead turns the stood-up fold `tilt` degrees counter-clockwise on screen. */
function band(
  id: string, key: string,
  o: { radius: number; width: number; arc: number; curve: Curve; order: number; max: number; tilt: number },
): string {
  push(key, {
    id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: P, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: HIDDEN,
    rotation3d: [-90, 90 - o.tilt, 0], sizeOverLifetime: o.curve,
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: o.radius, width: o.width, arc: o.arc, segments: 40 },
      texture: SOLID, blend: 'alpha', intensity: 1, order: o.order, cull: 'none',
    },
  });
  return id;
}

/** Unit vector pointing down, turned `deg` degrees counter-clockwise (the hanging direction of a tilted fold). */
const down = (deg: number): [number, number] => [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];

// ---- Near ribbon, tilted so it rises gently to the left. The base is one long fold across the view: the thin bright
// lower edge (the brightest value, on a dark outline rim so it reads on a light sky) under a mid band, both narrowing to points at the ends, so the lower edge is one
// continuous arc. Over it, eight shorter folds side by side, each overlapping its neighbours: a mid fold that grows out
// of the base and a dark fold behind it that rises above, so the top edge is a row of soft swells, dark over mid (the
// sheet fades upward). Their lower edges sit inside the base. Phase groups by position (k mod G): each fold rises and
// sinks a quarter period after its left neighbour, so a wave runs sideways along the top of the ribbon.
const NZ = -0.8;
const TILT = -8; // degrees, counter-clockwise on screen
const RB = 9; // base fold circle radius (m): the centre sits this far from the lower edge
const LOW: [number, number] = [0.1, 1.5 + (6 - NZ) * 0.112]; // middle of the lower edge
const BASE_ARC = 2 * Math.asin(2.05 / RB) * (180 / Math.PI); // tip to tip about 4.1 m
const CB: [number, number] = [LOW[0] - RB * down(TILT)[0], LOW[1] - RB * down(TILT)[1]]; // base circle centre
{
  const c = pulse(0.004, 0);
  const base = [
    band('near_base', 'near_mid', { radius: RB - 0.06, width: 0.3, arc: BASE_ARC * 0.97, curve: c, order: -3, max: 2, tilt: TILT }),
    band('near_rim', 'near_rim', { radius: RB + 0.035, width: 0.17, arc: BASE_ARC * 1.01, curve: c, order: -2, max: 2, tilt: TILT }),
    band('near_edge', 'near_edge', { radius: RB, width: 0.13, arc: BASE_ARC, curve: c, order: -1, max: 2, tilt: TILT }),
  ];
  carrier('near_b', [CB[0], CB[1], NZ], base);
}
const R = 4; // fold circle radius (m)
const ARC = 16; // degrees: a fold is about 1.1 m long
const G = 4;
const LIFT = 0.024; // size swing: a fold moves up and down by R * LIFT
const groups = Array.from({ length: G }, (_, g) => {
  const c = pulse(LIFT, -g / G);
  return [
    band(`near_top_${g}`, 'near_top', { radius: R - 0.16, width: 0.3, arc: ARC * 0.9, curve: c, order: -5, max: 6, tilt: TILT }),
    band(`near_mid_${g}`, 'near_mid', { radius: R, width: 0.25, arc: ARC, curve: c, order: -4, max: 6, tilt: TILT }),
  ];
});
const NN = 8;
for (let k = 0; k < NN; k++) {
  const phi = -7 + (13 * k) / (NN - 1); // degrees along the base arc
  const [dx, dy] = down(TILT + phi);
  const lift = 0.16 + 0.02 * Math.sin(2.2 * k + 0.5); // fold bottoms sit inside the base, at uneven heights
  const [hx, hy] = down(TILT);
  const bottom = [CB[0] + (RB - lift) * dx, CB[1] + (RB - lift) * dy];
  carrier(`near_f${k}`, [bottom[0] - R * hx, bottom[1] - R * hy, NZ - 0.02], groups[k % G]!);
}

// ---- Back ribbon: one long, thin, darker fold further back across the full width, over a slightly brighter lower
// edge, higher on screen and tilted against the near ribbon, so it crosses behind the near ribbon's raised left end. It sways half a period against the near ribbon.
{
  const RF = 20;
  const tilt = 4;
  const c = pulse(0.008, 0.5);
  const f = [
    band('far_body', 'far_body', { radius: RF - 0.05, width: 0.3, arc: 17, curve: c, order: -7, max: 2, tilt }),
    band('far_edge', 'far_edge', { radius: RF, width: 0.1, arc: 17.6, curve: c, order: -6, max: 2, tilt }),
  ];
  const z = -3.4;
  const low: [number, number] = [0.1, 1.5 + (6 - z) * 0.2];
  carrier('far_f', [low[0] - RF * down(tilt)[0], low[1] - RF * down(tilt)[1], z], f);
}

// ---- Stars: one sparse twinkle emitter, fired over the ribbons by two unseen carriers; a steady rate plus a seed
// burst and a late burst that keeps each emission alive for the whole period.
{
  push('star', {
    id: 'star', sub: true, anchor: 'source', loop: false, maxParticles: 20, lifetime: [1.4, 2], speed: 0, size: [0.08, 0.11],
    rate: 1.2, bursts: [{ time: 0, count: 1 }, { time: P - 0.1, count: 1 }], shape: { type: 'circle', radius: 0.45 },
    space: 'world', rotation: [0, 45], colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.35, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  });
  carrier('star_l', [-1.5, 2.15, -3.4], ['star']);
  carrier('star_r', [1.6, 2.2, -3.4], ['star']);
}

function look(el: El): Record<string, Gradient> {
  const p = RAMPS[el];
  const flat = (c: string) => bandsAt([[0, c, 1]]);
  const g: Record<string, Gradient> = {
    hidden: HIDDEN,
    near_rim: flat(mute(p[0], 0.1)),
    near_edge: flat(mute(mix(p[3], p[4], 0.5), 0.05)),
    near_mid: flat(mute(p[2], 0.12)),
    near_top: flat(mute(mix(p[1], p[0], 0.2), 0.25)),
    far_edge: flat(mute(p[2], 0.5)),
    far_body: flat(mute(mix(p[1], p[0], 0.45), 0.4)),
    star: bandsAt([[0, p[3], 1], [0.2, p[4], 1], [0.7, p[3], 1]]),
  };
  return Object.fromEntries(out.map(({ e, key }) => [e.id, g[key]!]));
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
  emitters: out.map(({ e }) => ({ ...e, colorOverLifetime: LOOKS.arcane[e.id]! })),
});
