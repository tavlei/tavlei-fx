// environment_loop/glyphs, toon (idle): glowing runes float slowly up in the air, lighting what is near.
// Four rune kinds (dagaz, jera, othala, thurs), each three same-size flat masks stacked: a dark ink outline, a pale
// body and a near-white thin core stroke (the brightest value). A rune pops in past full size, settles, drifts up and
// a little sideways, then swells a touch and shrinks out. Small star motes drift up between them and a light breathes.
// Seamless loop: one loop phase of P s. Every rune slot is a hidden carrier fired at a fixed time each period; at its
// death it spawns the three layers of its rune at one spot, so they stay stacked. Each kind has one slot that crosses
// the period end; a t = 0 carrier spawns that rune at the age it would have then (the tail of its life and size), so
// frame 1 matches the last frame. The motes are a steady stream with a t = 0 prewarm. Idle tier: small, muted ramps.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'fire' | 'ice';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c) => mute(c, 0.25)) as unknown as Palette;
/** taxonomy/element.yaml ramps, dark to light, muted for the idle tier. */
const RAMPS: Record<El, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  ice: muted(['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff']),
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const HIDDEN = flat('#000000', 0);

const at = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The part of a curve after `f`, remapped to 0..1 (values kept). */
const tail = (c: Curve, f: number): Curve =>
  [[0, at(c, f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];

/** Loop period (s). */
const P = 8;
/** Rune life (s), rise speed (m/s) and size (m). */
const LIFE = 5.2;
const VY = 0.09;
const SIZE = 0.34;
/** Carrier life: it fires its death sub emitters a few steps after its burst. */
const CL = 0.05;
/** Rune size over its life: pops past full size, settles, holds, swells a touch and shrinks out. */
const RUNE: Curve = [[0, 0], [0.025, 1.3], [0.05, 0.9], [0.075, 1.04], [0.1, 1], [0.86, 1], [0.92, 1.1], [1, 0]];

type Rune = 'dagaz' | 'jera' | 'othala' | 'thurs';
/** A rune slot: born at time `t` (s into the period) at `x`, `y`, `z` (m from the source). */
type Slot = { t: number; x: number; y: number; z: number };
/** `early` ends inside the period; `late` crosses its end (and so also lives at t = 0). */
type Kind = { rune: Rune; tilt: number; vx: number; early: Slot; late: Slot };
const KINDS: Kind[] = [
  { rune: 'jera', tilt: 6, vx: 0.02, early: { t: 0.0, x: -0.5, y: 0.42, z: 0.1 }, late: { t: 4.0, x: -0.36, y: 0.32, z: -0.1 } },
  { rune: 'dagaz', tilt: -5, vx: -0.02, early: { t: 0.9, x: 0.26, y: 0.36, z: 0.05 }, late: { t: 5.0, x: 0.06, y: 0.4, z: 0.15 } },
  { rune: 'othala', tilt: 4, vx: 0.015, early: { t: 1.8, x: -0.14, y: 0.3, z: -0.12 }, late: { t: 6.0, x: 0.46, y: 0.34, z: 0.0 } },
  { rune: 'thurs', tilt: -7, vx: -0.02, early: { t: 2.7, x: 0.5, y: 0.4, z: 0.18 }, late: { t: 7.0, x: -0.18, y: 0.3, z: 0.05 } },
];
/** Layers back to front: ink outline, pale body, near-white core stroke (ramp index). */
const LAYERS = [['out', 1], ['body', 3], ['core', 4]] as const;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', ...o,
});
const carrierRender = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };

/** The three stacked layers of a rune kind, spawned by a carrier's death; `f` = the age share they start at. */
function layers(k: Kind, p: Palette, suffix: string, f: number): Emitter[] {
  return LAYERS.map(([layer, band]) => em({
    id: `${k.rune}${suffix}_${layer}`, sub: true, lifetime: LIFE * (1 - f), size: SIZE, maxParticles: 3,
    rotation: k.tilt, velocity: [k.vx, VY, 0], colorOverLifetime: flat(p[band]),
    sizeOverLifetime: f > 0 ? tail(RUNE, f) : RUNE,
    render: { mode: 'billboard', texture: { file: `textures/toon/rune_${k.rune}_${layer}.png` }, blend: 'alpha', intensity: 1 },
  }));
}
const carrier = (id: string, time: number, pos: [number, number, number], subs: Emitter[], loop: boolean): Emitter => em({
  id, phase: 'loop', loop, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], maxParticles: 1,
  velocity: carry(pos, CL), colorOverLifetime: HIDDEN, render: carrierRender,
  subEmitters: subs.map((s) => ({ trigger: 'death' as const, emitter: s.id })),
});

/** One rune kind: two slot carriers sharing one set of layers, plus the t = 0 tail of the late slot. */
function rune(k: Kind, p: Palette): Emitter[] {
  const main = layers(k, p, '', 0);
  // The late rune was born at k.late.t one period ago; its layers appear at t = CL, at this age.
  const age = P - k.late.t + CL;
  const pre = layers(k, p, '_pre', age / LIFE);
  const { early: e, late: l } = k;
  return [
    carrier(`${k.rune}_a`, Math.max(0, e.t - CL), [e.x, e.y, e.z], main, true),
    carrier(`${k.rune}_b`, l.t - CL, [l.x, l.y, l.z], main, true),
    carrier(`${k.rune}_pre`, 0, [l.x + k.vx * age, l.y + VY * age, l.z], pre, false),
    ...main, ...pre,
  ];
}

// ---- motes: a steady stream with a t = 0 prewarm (hidden carriers place motes of each age where they would be) ----
const MOTE_LIFE = 2.4;
const MOTE_V = 0.3;
const moteCurve: Curve = [[0, 0.3], [0.1, 1.2], [0.2, 1], [0.8, 0.9], [1, 0]];
const moteColour = (p: Palette): Gradient => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]);
function motes(p: Palette): Emitter[] {
  const base = em({
    id: 'motes', phase: 'loop', loop: true, rate: 2.5, bursts: [], maxParticles: 14, lifetime: [MOTE_LIFE - 0.3, MOTE_LIFE + 0.3],
    size: [0.045, 0.06], shape: { type: 'sphere', radius: 0.5 }, velocity: [0, MOTE_V, 0], rotation: [0, 360],
    noise: { strength: 0.12, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: moteColour(p), sizeOverLifetime: moteCurve,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  });
  const out: Emitter[] = [];
  const groups = 2;
  for (let g = 0; g < groups; g++) {
    const f = (g + 0.5) / groups;
    const a = f * MOTE_LIFE;
    const id = `motes_pre${g}`;
    out.push(em({
      id, phase: 'loop', lifetime: CL, size: 0.01, velocity: carry([0, MOTE_V * a + 0.5, 0], CL), colorOverLifetime: HIDDEN,
      render: carrierRender, subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
    }));
    const c = at(moteCurve, f);
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, rate: 0, maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], lifetime: [MOTE_LIFE * (1 - f) - 0.2, MOTE_LIFE * (1 - f) + 0.2],
      size: [0.045 * c, 0.06 * c], shape: { type: 'sphere', radius: 0.5 },
      colorOverLifetime: bandsAt(f < 0.35 ? [[0, p[4], 1], [(0.35 - f) / (1 - f), p[3], 1], [(0.7 - f) / (1 - f), p[2], 1]]
        : f < 0.7 ? [[0, p[3], 1], [(0.7 - f) / (1 - f), p[2], 1]] : [[0, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [Math.max(0.01, (0.8 - f) / (1 - f)), 0.9 / c], [1, 0]],
    });
  }
  // The stream starts at 0.5 m (a carrier lifts it), like the prewarmed ones.
  return [...out, em({
    id: 'motes_lift', phase: 'loop', loop: true, rate: 2.5, bursts: [], maxParticles: 4, lifetime: CL, size: 0.01,
    velocity: carry([0, 0.5, 0], CL), colorOverLifetime: HIDDEN, render: carrierRender,
    subEmitters: [{ trigger: 'death', emitter: 'motes' }],
  }), { ...base, sub: true, phase: undefined, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }] }];
}

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  return [...motes(p), ...KINDS.flatMap((k) => rune(k, p))];
};

const FIRE = build('fire');
const ICE = build('ice');
const grads = (list: Emitter[]): Record<string, Gradient> => Object.fromEntries(list.map((e) => [e.id, e.colorOverLifetime]));

/** Light breathing over one period: slow and uneven, the same value at both ends. */
const breath: [number, number][] = [
  [0, 0.9], [0.12, 1.05], [0.25, 0.85], [0.37, 1.0], [0.5, 0.8], [0.62, 1.05], [0.75, 0.9], [0.87, 1.0], [1, 0.9],
];

export default defineEffect({
  id: 'environment_loop/glyphs',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, ice: { gradients: grads(ICE) } },
  emitters: FIRE,
  lights: [{ id: 'glow', anchor: 'source', phase: 'loop', color: 'element', intensity: breath, range: 2 }],
});
