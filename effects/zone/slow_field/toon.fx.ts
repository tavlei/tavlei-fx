// zone/slow_field, toon (ice, wind; defensive): a dome of thick, slow air over a patch of ground. Intro: the boundary
// ring snaps out past its radius and settles, the dome swells up out of the ground past full size and squashes back, a
// bold arched outline lands on its silhouette. Loop: the dome is two nested flat tint shells (denser near the ground),
// outlined by a dark-backed arch and a ring on the ground; a light arc crawls round the ring in stepped ticks like a
// slow clock hand; specks (snowflakes for ice, leaves for wind) drift lazily inside, swirl lines of warped air flick
// on and off at three heights, and puffs (frost mist, dust) swell and settle round the base. Outro: the specks stop,
// the arch goes first, the dome sinks back into the ground in steps, the ring shrinks away last in steps. Defensive tier:
// muted, medium size. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
//
// Hold parts are one particle per loop period living a step longer (no seam); placed parts ride unseen carriers
// (`carry`).
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const ramp = (p: string[]): Palette => p.map((c) => mute(c, 0.3)) as unknown as Palette;
/** taxonomy/element.yaml ramps, dark to light, muted for the defensive tier. */
const RAW = {
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
const RAMPS: Record<string, Palette> = { ice: ramp(RAW.ice), wind: ramp(RAW.wind) };
/** Dome tint: the element's mid band, barely muted (a clean tint at low alpha, not a dark slate). */
const mix = (a: string, b: string, k: number): string =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** Between the mid and the dark band, so it still reads on a light ground. */
const fill = (r: string[]) => mute(mix(r[2]!, r[1]!, 0.4), 0.05);
const FILL: Record<string, string> = { ice: fill(RAW.ice), wind: fill(RAW.wind) };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const INTRO = 0.45;
const P = 1.6;
const LOOP_END = INTRO + P;
const OUT = 0.8;
const END = LOOP_END + OUT;
/** Dome / boundary radius (m). */
const R = 1.25;
const CL = 0.04;
/** Camera tilt of the elevated rig seen from the dome centre (degrees above the ground): the arch outline is tilted
 * back by it, so it lies on the dome's silhouette. */
const TILT = 42;
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const still: Curve = [[0, 1], [1, 1]];
/** Slow breathing over one loop period (ends equal: no seam). */
const breathe: Curve = [[0, 1], [0.25, 1.025], [0.5, 1], [0.75, 0.985], [1, 1]];

type Ph = 'intro' | 'loop' | 'outro';
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'local', colorOverLifetime: [], ...o,
});
/** A held part: one particle per phase (per period in the loop). */
const held = (ph: Ph) => ({
  phase: ph, loop: ph === 'loop', lifetime: ph === 'intro' ? INTRO + 0.03 : ph === 'loop' ? P + 0.02 : OUT,
});
const mesh = (m: NonNullable<Emitter['render']['mesh']>, order: number, cull?: 'none') => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order, ...(cull ? { cull } : {}) },
});
const bb = (texture: 'disc' | 'star' | 'puff' | 'crescent', order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const subs = (ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));

const ringMesh = (inner: number, outer: number) => ({ procedural: 'ring' as const, inner, outer, segments: 72 });
const domeMesh = (r: number) => ({ procedural: 'dome' as const, radius: r, segments: 48 });
/** The arch on the dome silhouette: a half-circle crescent stood up across X and tilted back toward the camera's view. */
const archMesh = (r: number, w: number) => ({ procedural: 'crescent' as const, radius: r, width: w, arc: 180, segments: 48 });
const ARCH_ROT: [number, number, number] = [-TILT, 90, 90];

/** Intro pop: out of nothing past full size, squash back, settle. Outro sink: swell a touch, then cut down in steps. */
const POP: Curve = [[0, 0.1], [0.35, 1.12], [0.55, 0.94], [0.72, 1], [1, 1]];
const sink = (a: number, b: number): Curve => [[0, 1], [a, 1.05], [a + 0.01, 0.8], [b, 0.7], [b + 0.01, 0.4], [b + 0.15, 0.3], [b + 0.16, 0], [1, 0]];

const emitters: Emitter[] = [];
const phases: Ph[] = ['intro', 'loop', 'outro'];

// ---- Floor tint under everything.
for (const ph of phases)
  emitters.push(em({
    id: `floor_${ph}`, ...held(ph), size: 2 * R, sizeOverLifetime: ph === 'intro' ? POP : ph === 'loop' ? still : [[0, 1], [0.3, 1], [0.31, 0.6], [0.5, 0.55], [0.51, 0], [1, 0]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  }));

// ---- Boundary ring on the ground: wide ink band under a light band.
for (const ph of phases) {
  const soc: Curve = ph === 'intro' ? POP : ph === 'loop' ? still : [[0, 1], [0.45, 1.04], [0.46, 0.85], [0.62, 0.8], [0.63, 0.55], [0.76, 0.5], [0.77, 0], [1, 0]];
  emitters.push(
    em({ id: `ring_ink_${ph}`, ...held(ph), size: 1, sizeOverLifetime: soc, ...mesh(ringMesh(R - 0.13, R + 0.05), -1) }),
    em({ id: `ring_${ph}`, ...held(ph), size: 1, sizeOverLifetime: soc, ...mesh(ringMesh(R - 0.09, R), -1) }),
  );
}
// Clock hand: a light arc ticks round the ring, twelve steps per period.
const TICKS = 12;
for (let k = 0; k < TICKS; k++)
  emitters.push(em({
    id: `tick${k}`, phase: 'loop', loop: true, lifetime: (P / TICKS) * 1.5, size: 1,
    bursts: [{ time: (P * k) / TICKS, count: 1 }], rotation3d: [0, -(360 / TICKS) * k - 60, 0],
    sizeOverLifetime: [[0, 0.97], [0.15, 1.02], [0.3, 1], [1, 1]],
    ...mesh({ procedural: 'crescent', radius: R + 0.01, width: 0.12, arc: 40, segments: 16 }, -1),
  }));

// ---- Dome: two nested flat tint shells (the overlap is a denser band low and in the middle).
for (const ph of phases) {
  const soc: Curve = ph === 'intro' ? POP : ph === 'loop' ? breathe : [[0, 1], [0.08, 1.05], [0.09, 0.84], [0.4, 0.8], [0.41, 0.55], [0.6, 0.5], [0.61, 0], [1, 0]];
  emitters.push(
    em({ id: `dome_${ph}`, ...held(ph), size: 1, sizeOverLifetime: soc, ...mesh(domeMesh(R), 0) }),
    em({ id: `dome_in_${ph}`, ...held(ph), size: 1, sizeOverLifetime: soc, ...mesh(domeMesh(R * 0.72), 0) }),
  );
}

// ---- Ground puffs round the base (frost mist / dust): seeds slide out to fixed spots and fire a lobed puff.
const PUFFS = 7;
for (let k = 0; k < PUFFS; k++) {
  const a = ((360 / PUFFS) * k + 11) * (Math.PI / 180);
  const r = R * (k % 2 ? 0.72 : 0.84);
  emitters.push(em({
    id: `puff${k}_seed`, phase: 'loop', loop: true, lifetime: CL, size: 0.01,
    bursts: [{ time: (0.7 * P * ((k * 3) % PUFFS)) / PUFFS, count: 1 }],
    velocity: carry([Math.cos(a) * r, 0.12, Math.sin(a) * r], CL), subEmitters: subs(['puff']), render: bb('disc', 1),
  }));
}
emitters.push(em({
  id: 'puff', sub: true, maxParticles: 16, lifetime: 0.78, size: [0.36, 0.46], rotation: [0, 360], space: 'world',
  velocity: [0, 0.08, 0], sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.22, 0.95], [0.3, 1], [0.7, 1.05], [0.71, 0.75], [0.84, 0.7], [0.85, 0], [1, 0]],
  render: bb('puff', 1),
}));

// ---- Swirl lines of warped air: flat arcs flick on at three heights, hold, and cut out.
const SWIRL_Y = [0.3, 0.62, 0.92];
SWIRL_Y.forEach((y, k) => {
  emitters.push(em({
    id: `swirl${k}_seed`, phase: 'loop', loop: true, lifetime: CL, size: 0.01,
    bursts: [{ time: (P * k) / 3 + 0.05, count: 1 }, { time: (P * k) / 3 + P / 2, count: 1 }],
    velocity: carry([0, y, 0], CL), subEmitters: subs([`swirl${k}`]), render: bb('disc', 1),
  }));
  const rr = Math.sqrt(R * R - y * y) * 0.82;
  emitters.push(em({
    id: `swirl${k}`, sub: true, maxParticles: 4, lifetime: 0.62, size: 1, space: 'world', rotation3d: [0, [0, 360], 0],
    sizeOverLifetime: [[0, 0.6], [0.12, 1.08], [0.22, 1], [0.6, 1.04], [0.61, 0.9], [0.8, 0.9], [0.81, 0], [1, 0]],
    ...mesh({ procedural: 'crescent', radius: rr, width: 0.09, arc: 110, segments: 32 }, 1, 'none'),
  }));
});

// ---- Specks: carriers rise to random spots in the dome and leave a speck that drifts slowly (snowflake / leaf).
const SPECKS = 8;
/** Seconds a carrier of life CL flies before it fires (2 steps). */
const SEED_T = 2 / 60;
emitters.push(em({
  id: 'speck_seed', phase: 'loop', loop: true, maxParticles: 16, lifetime: CL, size: 0.01, space: 'world',
  bursts: Array.from({ length: SPECKS }, (_, k) => ({ time: (0.8 * P * k) / SPECKS, count: 2 })),
  shape: { type: 'sphere', radius: 0.01 }, speed: [0.25 / SEED_T, 0.75 / SEED_T], velocity: [0, 0.5 / SEED_T, 0],
  subEmitters: subs(['flake', 'leaf']),
  render: bb('disc', 1),
}));
const drift = {
  sub: true, maxParticles: 40, lifetime: [0.9, 1.1] as [number, number], space: 'world' as const,
  shape: { type: 'sphere' as const, radius: 0.02 }, speed: [0.06, 0.14] as [number, number], velocity: [0.05, -0.1, 0] as [number, number, number],
  sizeOverLifetime: [[0, 0], [0.08, 1.35], [0.16, 0.95], [0.22, 1], [0.7, 1], [0.71, 0.65], [0.82, 0.6], [0.83, 0], [1, 0]] as Curve,
};
emitters.push(
  em({ id: 'flake', ...drift, size: [0.17, 0.23], rotation: [0, 90], render: bb('star', 2) }),
  em({ id: 'leaf', ...drift, size: [0.19, 0.25], rotation: [0, 360], render: bb('crescent', 2) }),
);

// ---- Arch outline on the dome silhouette (ink under light), drawn over the dome.
for (const ph of phases) {
  const soc = ph === 'intro' ? POP : ph === 'loop' ? breathe : [[0, 1], [0.08, 1.05], [0.09, 0.84], [0.2, 0.8], [0.21, 0], [1, 0]] as Curve;
  emitters.push(
    em({ id: `arch_ink_${ph}`, ...held(ph), size: 1, rotation3d: ARCH_ROT, sizeOverLifetime: soc, ...mesh(archMesh(R + 0.03, 0.17), 3, 'none') }),
    em({ id: `arch_${ph}`, ...held(ph), size: 1, rotation3d: ARCH_ROT, sizeOverLifetime: soc, ...mesh({ ...archMesh(R - 0.005, 0.07), arc: 140 }, 3, 'none') }),
  );
}

// ---- Intro: the base puffs all swell up at once round the edge as the dome lands, one after another.
for (let k = 0; k < PUFFS; k += 2) {
  const a = ((360 / PUFFS) * k + 11) * (Math.PI / 180);
  const r = R * (k % 2 ? 0.72 : 0.84);
  emitters.push(em({
    id: `puff${k}_in`, phase: 'intro', lifetime: CL, size: 0.01, bursts: [{ time: 0.1 + 0.02 * k, count: 1 }],
    velocity: carry([Math.cos(a) * r, 0.12, Math.sin(a) * r], CL), subEmitters: subs(['puff']), render: bb('disc', 1),
  }));
}

const look = (p: Palette, ice: boolean, fc: string): Record<string, Gradient> => {
  const f = [fc];
  const g: Record<string, Gradient> = {
    floor_intro: bandsAt([[0, f[0], 0.08]]),
    floor_loop: bandsAt([[0, f[0], 0.08]]),
    floor_outro: bandsAt([[0, f[0], 0.08], [0.3, f[0], 0.05]]),
    ring_ink_intro: bandsAt([[0, p[0], 1]]),
    ring_intro: bandsAt([[0, p[3], 1]]),
    ring_ink_loop: bandsAt([[0, p[0], 1]]),
    ring_loop: bandsAt([[0, p[3], 1]]),
    ring_ink_outro: bandsAt([[0, p[0], 1]]),
    ring_outro: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 1]]),
    dome_intro: bandsAt([[0, f[0], 0.26]]),
    dome_in_intro: bandsAt([[0, f[0], 0.15]]),
    dome_loop: bandsAt([[0, f[0], 0.26]]),
    dome_in_loop: bandsAt([[0, f[0], 0.15]]),
    dome_outro: bandsAt([[0, f[0], 0.26]]),
    dome_in_outro: bandsAt([[0, f[0], 0.15]]),
    puff: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.71, p[1], 1]]),
    flake: ice ? bandsAt([[0, p[3], 1], [0.16, p[2], 1]]) : HIDDEN,
    leaf: ice ? HIDDEN : bandsAt([[0, p[2], 1], [0.71, p[1], 1]]),
    speck_seed: HIDDEN,
    arch_ink_intro: bandsAt([[0, p[0], 1]]),
    arch_intro: bandsAt([[0, p[3], 1]]),
    arch_ink_loop: bandsAt([[0, p[0], 1]]),
    arch_loop: bandsAt([[0, p[3], 1]]),
    arch_ink_outro: bandsAt([[0, p[0], 1]]),
    arch_outro: bandsAt([[0, p[3], 1], [0.1, p[2], 1]]),
  };
  for (let k = 0; k < PUFFS; k++) g[`puff${k}_seed`] = HIDDEN;
  for (let k = 0; k < PUFFS; k += 2) g[`puff${k}_in`] = HIDDEN;
  for (let k = 0; k < TICKS; k++) g[`tick${k}`] = bandsAt([[0, p[4], 1], [0.5, p[3], 1]]);
  SWIRL_Y.forEach((_, k) => {
    g[`swirl${k}_seed`] = HIDDEN;
    g[`swirl${k}`] = bandsAt([[0, p[3], 1], [0.22, p[2], 1], [0.61, p[1], 1]]);
  });
  return g;
};

const LOOKS: Record<string, Record<string, Gradient>> = { ice: look(RAMPS.ice!, true, FILL.ice!), wind: look(RAMPS.wind!, false, FILL.wind!) };

export default defineEffect({
  id: 'zone/slow_field',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOKS.ice![e.id]! })),
  rigView: 'elevated',
});
