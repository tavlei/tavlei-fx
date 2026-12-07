// weather/aurora, toon (arcane, ice; idle): slow curtains of coloured light high in the sky, over the top of the view,
// behind gameplay. Two curtains: a big near one and a smaller, muted one further back to the right. A curtain is a row
// of hanging folds that overlap into one soft sheet: each fold is a rounded bright cap (the brightest value, with a dark
// outline rim so it reads on a light sky) over a mid band and a long dark band that narrows downward, so the curtain
// steps down in three flat bands and fades downward by shrink; no pointed tips. Motion: every third fold swells and
// settles together, a third of a period after its right neighbour, so a wave runs right to left along the top edge;
// the folds sway up and down while the dark hem sways the other way (the folds stretch and close), and the far curtain
// sways against the near one. In front, one sparse star emitter. Idle tier: muted colours, nothing in the play space
// below the top third of the view.
//
// Seamless loop, no prewarm: every part lives exactly one period and is reborn on the same spot on the same beat (an
// unseen carrier per fold flies there each period and fires it), and every size and sway curve ends where it starts,
// so frame 1 matches frame 12. About 30 emitters; parts are shared mesh emitters (a dome cap, upside-down cones), so
// draw calls stay at 15. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** Sway over one period: up `amp` at P / 2 and back (negative `amp`: down and back). */
const sway = (amp: number) => ({ velocity: [0, (4 * amp) / P, 0] as [number, number, number], gravity: (8 * amp) / (P * P) });
/** Periodic size curve: 1 + m sin(2 pi (u + phase)), sampled in 12 steps (ends equal). */
const pulse = (m: number, phase: number): Curve =>
  Array.from({ length: 13 }, (_, i): [number, number] => [i / 12, 1 + m * Math.sin(2 * Math.PI * (i / 12 + phase))]);
const FLAT: Curve = [[0, 1], [1, 1]];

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
/** A band part: lives one period, sways, keeps its own periodic size curve. Meshes hang from their carrier spot: a
 * `cone` turned upside down (a fold that narrows downward) or a `dome` (the rounded top). */
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
type Mesh = { procedural: 'cone'; radiusBottom: number; radiusTop: number; height: number; segments: number } | { procedural: 'dome'; radius: number; segments: number };
function part(id: string, key: string, o: { mesh: Mesh; curve: Curve; amp: number; order: number; max: number }): string {
  const hang = o.mesh.procedural === 'cone';
  push(key, {
    id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: P, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: HIDDEN,
    ...sway(o.amp), sizeOverLifetime: o.curve, ...(hang ? { rotation3d: [180, 0, 0] as [number, number, number] } : {}),
    render: { mode: 'mesh', mesh: o.mesh, texture: SOLID, blend: 'alpha', intensity: 1, order: o.order, cull: 'none' },
  });
  return id;
}
const cone = (r0: number, r1: number, h: number): Mesh => ({ procedural: 'cone', radiusBottom: r0, radiusTop: r1, height: h, segments: 20 });
const dome = (r: number): Mesh => ({ procedural: 'dome', radius: r, segments: 20 });

// ---- Near curtain: nine hanging folds side by side along a low uneven arch. A fold, back to front: a dark outline
// cap, the long dark fold narrowing downward, a shorter mid band over it and the bright rounded cap on top (the
// brightest value). Neighbouring folds overlap into one sheet with rounded lobes at the bottom. Every third fold
// swells and settles together, a third of a period after its right neighbour: a wave that runs right to left.
const NZ = -0.5;
const topY = (x: number) => 2.6 + 0.09 * Math.cos(0.9 * x + 0.5) + 0.05 * Math.sin(2.3 * x + 1);
const G = 3; // phase groups
const AMP = 0.05; // sway of the folds (the dark hem sways the other way; the far curtain against the near one)
const R = 0.25;
const groups = Array.from({ length: G }, (_, g) => {
  const c = pulse(0.14, g / G);
  return [
    part(`near_shell_${g}`, 'near_shell', { mesh: dome(R + 0.035), curve: c, amp: AMP, order: -6, max: 8 }),
    part(`near_low_${g}`, 'near_low', { mesh: cone(R, R * 0.7, 0.86), curve: c, amp: -0.08, order: -5, max: 8 }),
    part(`near_mid_${g}`, 'near_mid', { mesh: cone(R, R * 0.88, 0.36), curve: c, amp: AMP, order: -4, max: 8 }),
    part(`near_cap_${g}`, 'near_top', { mesh: dome(R), curve: c, amp: AMP, order: -3, max: 8 }),
  ];
});
const row = (n: number, x0: number, x1: number) => Array.from({ length: n }, (_, k) => x0 + ((x1 - x0) * k) / (n - 1));
/** Folds hang at slightly different heights, so the hem is uneven. */
const DROP = [0.02, -0.07, 0.06, -0.01, -0.08, 0.07, -0.03, 0.05, -0.05];
row(9, -1.78, 1.02).forEach((x, k) => carrier(`near_f${k}`, [x, topY(x) + DROP[k]!, NZ - 0.03 * (k % 2)], groups[k % G]!));

// ---- Far curtain: further back, to the right and lower on screen, smaller and muted; sways against the near one.
{
  const f = [
    part('far_cap', 'far_top', { mesh: dome(0.2), curve: FLAT, amp: -AMP, order: -8, max: 16 }),
    part('far_fold', 'far_low', { mesh: cone(0.2, 0.14, 0.62), curve: FLAT, amp: -AMP, order: -9, max: 16 }),
  ];
  row(7, 0.85, 2.55).forEach((x, k) => carrier(`far_f${k}`, [x, 2.66 + 0.1 * Math.sin(2.2 * x) + 0.05 * (k % 2), -3 - 0.1 * (k % 2)], f));
}

// ---- Stars: one sparse twinkle emitter, fired over the far curtain and the left sky; a steady rate plus a seed
// burst and a late burst that keeps each emission alive for the whole period.
{
  push('star', {
    id: 'star', sub: true, anchor: 'source', loop: false, maxParticles: 20, lifetime: [1.4, 2], speed: 0, size: [0.07, 0.1],
    rate: 1.2, bursts: [{ time: 0, count: 1 }, { time: P - 0.1, count: 1 }], shape: { type: 'circle', radius: 0.5 },
    space: 'world', rotation: [0, 45], colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.35, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  });
  // Two of the carriers above also fire the stars (their spot is the emission centre).
  for (const id of ['near_f1', 'far_f3']) out.find((k) => k.e.id === id)!.e.subEmitters!.push({ trigger: 'death', emitter: 'star' });
}

function look(el: El): Record<string, Gradient> {
  const p = RAMPS[el];
  const flat = (c: string) => bandsAt([[0, c, 1]]);
  const g: Record<string, Gradient> = {
    hidden: HIDDEN,
    near_shell: flat(p[0]),
    near_top: flat(mute(mix(p[3], p[4], 0.45), 0.08)),
    near_mid: flat(mute(p[2], 0.12)),
    near_low: flat(mute(p[1], 0.12)),
    far_top: flat(mute(p[3], 0.45)),
    far_low: flat(mute(p[2], 0.5)),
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
