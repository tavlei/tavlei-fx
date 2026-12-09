// environment_loop/glyphs, realistic (fire, ice; idle): runes of burned light floating and drifting slowly up in the
// air, lighting what is near. Each glyph is the toon rune masks (textures/toon/rune_*) treated as light, not vector UI:
// a stroke of uneven, mottled colour (scrolling noise through the element ramp, with darker charred patches) whose
// edges waver like heat over it, a broken near-white hot line along its centre (noise-dissolved, so it burns in
// segments), and a soft lumpy glow bleeding round it; the glyph light reaches the ground through the dynamic light
// (no decal: the glyphs float). Motivated secondaries: fire: embers and a few sparks spitting off the strokes, thin soot
// wisps curling up above them (pre-lit smoke_column_a/b through a soot luma ramp) and a faint heat haze; ice: frost flecks, a few cold
// glints and thin cold vapour wisps. A light breathes and flickers with the glyphs.
// Seamless loop: one loop phase of P s. Every glyph slot is a hidden carrier fired at a fixed time each period; at its
// death it spawns the glyph's layers at one spot, so they stay stacked. Each kind has one slot that crosses the period
// end; a t = 0 carrier spawns that glyph at the age it would have then, so frame 1 matches the last frame. Steady
// streams are prewarmed by carriers that place particles of each age where they would be. Idle tier: small, muted.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** `neutral` is defined too (not left to the tint fallback), so its smoke keeps the soot ramp: grey glyphs, no flames. */
type El = 'fire' | 'ice' | 'neutral';
type Palette = readonly [string, string, string, string, string];

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[], k = 0.2): Palette => p.map((c) => mute(c, k)) as unknown as Palette;
/** taxonomy/element.yaml ramps, dark to light, muted for the idle tier. */
const RAMPS: Record<El, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  ice: muted(['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff']),
  neutral: muted(['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc']),
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const flat = (c: string, a = 1): Gradient => g([0, c, a], [1, c, a]);
const HIDDEN = flat('#000000', 0);

const curveAt = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The part of a curve after `f`, remapped to 0..1 (values kept). */
const tail = (c: Curve, f: number): Curve =>
  [[0, curveAt(c, f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
const alphaAt = (gr: Gradient, f: number): number => curveAt(gr.map((k): [number, number] => [k.t, k.a]), f);
/** The part of a gradient after `f`, remapped to 0..1. */
const gradTail = (gr: Gradient, f: number): Gradient => {
  if (f <= 0) return gr;
  const prev = [...gr].reverse().find((k) => k.t <= f) ?? gr[0]!;
  return [{ t: 0, color: prev.color, a: alphaAt(gr, f) }, ...gr.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
};

/** Loop period (s) = the whole effect. */
const P = 8;
/** Glyph life (s), rise speed (m/s) and size (m). */
const LIFE = 4.6;
const VY = 0.01;
const SIZE = 0.46;
/** Glyph slots spread sideways by this factor. */
const SPREAD = 1;
/** Carrier life: it fires its death sub emitters a few steps after its burst. */
const CL = 0.05;
/** Glyph size over life: near constant, so the dying and the kindling copy of a spot overlap as one rune. */
const GROW: Curve = [[0, 0.97], [0.08, 1], [0.87, 1], [1, 0.98]];

/** Per-glyph flicker of the light: uneven beats while it burns, a fade in and a burn out. `k` shifts the beats. The
 * next copy of a spot is born P/2 after this one (at life 0.87) and is full by life 0.08 of its own, while this one
 * burns out over 0.87..1: a crossfade in place, so a rune never drops out. */
const flicker = (c: string, a: number, k: number): Gradient => {
  const beats = [0.82, 1, 0.7, 0.95, 0.62, 1, 0.78, 0.9, 0.66, 1];
  const keys: [number, string, number][] = [[0, c, 0], [0.08, c, a]];
  for (let i = 0; i < 5; i++) keys.push([0.2 + i * 0.1675, c, a * beats[(i + k) % beats.length]!]);
  keys.push([1, c, 0]);
  return g(...keys);
};

type Rune = 'dagaz' | 'jera' | 'othala';
/** A glyph slot: born at time `t` (s into the period) at `x`, `y`, `z` (m from the source). */
type Slot = { t: number; x: number; y: number; z: number };
/** `early` ends inside the period; `late` crosses its end (and so also lives at t = 0). Both slots of a kind sit at
 * the same spot P/2 apart and LIFE is a little over P/2, and glyphs barely drift: each spot always holds its rune, the
 * new copy kindling in place while the old one burns out (no gap, no offset double, also across the loop wrap). */
type Kind = { rune: Rune; tilt: number; vx: number; k: number; early: Slot; late: Slot };
const KINDS: Kind[] = [
  { rune: 'jera', tilt: 9, vx: 0.012, k: 0, early: { t: 0.6, x: 0.44, y: 0.27, z: 0.1 }, late: { t: 4.6, x: 0.44, y: 0.27, z: 0.1 } },
  { rune: 'dagaz', tilt: -7, vx: -0.012, k: 3, early: { t: 1.9, x: -0.44, y: 0.33, z: 0.05 }, late: { t: 5.9, x: -0.44, y: 0.33, z: 0.05 } },
  { rune: 'othala', tilt: 5, vx: 0.008, k: 6, early: { t: 3.2, x: 0.0, y: 0.23, z: -0.1 }, late: { t: 7.2, x: 0.0, y: 0.23, z: -0.1 } },
];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', ...o,
});
const carrierRender = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };

/** Glyph layers, back to front: the bleed glow, the mottled stroke, the broken hot line. Gradients per element. */
type LayerName = 'bleed' | 'body' | 'core';
const LAYER_GRAD: Record<LayerName, (p: Palette, k: number) => Gradient> = {
  // Ice light is bluer and brighter per unit alpha, so its bleed is thinner.
  bleed: (p, k) => flicker(p[2], p === RAMPS.ice ? 0.015 : 0.055, k + 1),
  // The stroke's colour comes from the material (noise through the element ramp); this is its alpha.
  body: (p, k) => flicker(p[3], 0.88, k),
  core: (p, k) => flicker(p[4], 1, k + 2),
};
function layer(kind: Kind, name: LayerName, p: Palette, suffix: string, f: number): Emitter {
  const tex = name === 'bleed' ? 'soft_circle' : { file: `textures/toon/rune_${kind.rune}_${name === 'body' ? 'body' : 'core'}.png` };
  const render =
    name === 'bleed' ? { mode: 'billboard' as const, texture: tex, blend: 'additive' as const, intensity: 1, material: 'bleed' }
    : name === 'body' ? { mode: 'billboard' as const, texture: tex, blend: 'alpha' as const, intensity: 1, material: 'burn' }
    : { mode: 'billboard' as const, texture: tex, blend: 'additive' as const, intensity: 1.5, material: 'hot' };
  return em({
    id: `${kind.rune}${suffix}_${name}`, sub: true, lifetime: LIFE * (1 - f), maxParticles: 3,
    size: name === 'bleed' ? SIZE * 1.45 : SIZE, rotation: kind.tilt, velocity: [kind.vx, VY, 0],
    colorOverLifetime: gradTail(LAYER_GRAD[name](p, kind.k), f),
    sizeOverLifetime: f > 0 ? tail(GROW, f) : GROW,
    render,
  });
}
const LAYERS: LayerName[] = ['bleed', 'body', 'core'];
const layers = (kind: Kind, p: Palette, suffix: string, f: number): Emitter[] => LAYERS.map((n) => layer(kind, n, p, suffix, f));

const carrier = (id: string, time: number, pos: [number, number, number], subs: Emitter[], loop: boolean): Emitter => em({
  id, phase: 'loop', loop, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], maxParticles: 1,
  velocity: carry(pos, CL), colorOverLifetime: HIDDEN, render: carrierRender,
  subEmitters: subs.map((s) => ({ trigger: 'death' as const, emitter: s.id })),
});

/** One glyph kind: two slot carriers sharing one set of layers, plus the t = 0 tail of the late slot. */
function glyph(kind: Kind, p: Palette): Emitter[] {
  const main = layers(kind, p, '', 0);
  const age = P - kind.late.t + CL;
  const pre = layers(kind, p, '_pre', age / LIFE);
  const { early: e, late: l } = kind;
  return [
    carrier(`${kind.rune}_a`, Math.max(0, e.t - CL), [e.x * SPREAD, e.y, e.z], main, true),
    carrier(`${kind.rune}_b`, l.t - CL, [l.x * SPREAD, l.y, l.z], main, true),
    carrier(`${kind.rune}_pre`, 0, [l.x * SPREAD + kind.vx * age, l.y + VY * age, l.z], pre, false),
  ].concat(main, pre);
}

// ---- steady streams, each with a carrier prewarm (particles of each age placed where they would be) ----
const lo = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[0]);
const hi = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[1]);
function prewarm(base: Emitter, groups: number, lift: number): Emitter[] {
  const life = (lo(base.lifetime) + hi(base.lifetime)) / 2;
  const da = life / groups;
  const v = base.velocity ?? [0, 0, 0];
  const frames = base.textureSheet?.frames ?? 64;
  const out: Emitter[] = [];
  for (let k = 0; k < groups; k++) {
    const a = (k + 0.5) * da;
    const f = a / life;
    const id = `${base.id}_pre${k}`;
    const count = Math.max(1, Math.round(base.rate * da));
    const c = base.sizeOverLifetime ? curveAt(base.sizeOverLifetime, f) : 1;
    const s = (x: number) => x * c;
    out.push(em({
      id, phase: 'loop', lifetime: CL, size: 0.01, maxParticles: 1, velocity: carry([v[0] * a, lift + v[1] * a, v[2] * a], CL),
      colorOverLifetime: HIDDEN, render: carrierRender, subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
    }));
    const sizeCurve = base.sizeOverLifetime;
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, maxParticles: count + 2, rate: 0,
      bursts: [{ time: 0, count }],
      lifetime: [Math.max(0.1, lo(base.lifetime) - a), Math.max(0.12, hi(base.lifetime) - a)],
      size: typeof base.size === 'number' ? s(base.size) : [s(base.size[0]), s(base.size[1])],
      colorOverLifetime: gradTail(base.colorOverLifetime, f),
      ...(sizeCurve ? { sizeOverLifetime: tail(sizeCurve, f).map(([t, val]): [number, number] => [t, val / (c || 1)]) } : {}),
      ...(base.textureSheet ? { textureSheet: { ...base.textureSheet, startFrame: Math.floor(frames * f), cycles: 1 - f } } : {}),
    });
  }
  return out;
}
/** A stream lifted to `lift` m by its own hidden carrier, so it starts among the glyphs, not on the ground. */
function lifted(base: Emitter, lift: number, maxCarriers: number): Emitter[] {
  const id = `${base.id}_lift`;
  return [
    em({
      id, phase: 'loop', loop: true, rate: base.rate, bursts: [], maxParticles: maxCarriers, lifetime: CL, size: 0.01,
      velocity: carry([0, lift, 0], CL), colorOverLifetime: HIDDEN, render: carrierRender,
      subEmitters: [{ trigger: 'death', emitter: base.id }],
    }),
    { ...base, sub: true, phase: undefined, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }] },
  ];
}

const COLUMN_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COLUMN_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
/** Wisps: thin columns of smoke (fire) or cold vapour (ice) rising from just above the glyphs (behind them, order -1),
 * few, slow, growing and leaning, tapering out. Colour comes from the material ramp over the pre-lit column's luma (lit
 * tops, dark undersides); the tint is white, alpha only. One set per element (its own ramp), hidden in the other.
 * Scripted like the glyphs, not random: each wisp is born at a fixed time and spot every period, and the one that
 * crosses the period end also starts at t = 0 at the age (spot, size, alpha, clip frame) it would have then. */
const WISP_LIFE = 3.6;
const WISP_V: [number, number, number] = [0.03, 0.22, 0];
const WISP_GROW: Curve = [[0, 0.7], [0.4, 1], [1, 1.4]];
const WISP_FRAMES = 52;
type WispSlot = { t: number; x: number; z: number; size: number; rot: number; b: boolean };
/** One wisp a second, cycling over the three glyph spots: each glyph keeps a thin column rising off its top. */
const WISPS: WispSlot[] = [
  { t: 0.2, x: -0.44, z: -0.15, size: 0.62, rot: -4, b: false },
  { t: 1.2, x: 0.0, z: -0.2, size: 0.68, rot: 5, b: true },
  { t: 2.2, x: 0.44, z: -0.15, size: 0.6, rot: -6, b: false },
  { t: 3.2, x: -0.44, z: -0.15, size: 0.66, rot: 3, b: true },
  { t: 4.2, x: 0.0, z: -0.2, size: 0.62, rot: -3, b: false },
  { t: 5.2, x: 0.44, z: -0.15, size: 0.68, rot: 6, b: true },
  { t: 6.2, x: -0.44, z: -0.15, size: 0.6, rot: -5, b: false },
  { t: 7.2, x: 0.0, z: -0.2, size: 0.66, rot: 4, b: true },
];
function wispSlot(e: El, i: number, w: WispSlot, material: string, age: number, loop: boolean): Emitter[] {
  const f = age / WISP_LIFE;
  const id = `${e}_wisp${i}${loop ? '' : '_pre'}`;
  const pos: [number, number, number] = [w.x + WISP_V[0] * age, WISP_LIFT + WISP_V[1] * age, w.z];
  const c = curveAt(WISP_GROW, f);
  const sub: Emitter = em({
    id: `${id}_p`, sub: true, lifetime: WISP_LIFE - age, size: w.size * c, maxParticles: 2, rotation: w.rot, velocity: WISP_V,
    colorOverLifetime: gradTail(WISP_A, f), sizeOverLifetime: tail(WISP_GROW, f).map(([t, v]): [number, number] => [t, v / c]),
    textureSheet: { cols: 8, rows: 8, frames: WISP_FRAMES, mode: 'lifetime', cycles: 1 - f, ...(f > 0 ? { startFrame: Math.floor(WISP_FRAMES * f) } : {}) },
    render: { mode: 'billboard', texture: w.b ? COLUMN_B : COLUMN_A, blend: 'alpha', intensity: 1, material, order: -1 },
  });
  const seed = em({
    id, phase: 'loop', loop, lifetime: CL, size: 0.01, maxParticles: 1, bursts: [{ time: loop ? w.t - CL : 0, count: 1 }],
    velocity: carry(pos, CL), colorOverLifetime: HIDDEN, render: carrierRender, subEmitters: [{ trigger: 'death', emitter: sub.id }],
  });
  return [seed, sub];
}
const wisps = (e: El, material: string): Emitter[] => WISPS.flatMap((w, i) => {
  const out = wispSlot(e, i, w, material, 0, true);
  const age = P - w.t + CL;
  if (age < WISP_LIFE - 0.1) out.push(...wispSlot(e, i, w, material, age, false));
  return out;
});
const WISP_A: Gradient = g([0, '#ffffff', 0], [0.15, '#ffffff', 0.32], [0.6, '#ffffff', 0.22], [1, '#ffffff', 0]);
/** Smoke lift (m): the wisps start at the glyph tops (behind them, order -1), above the flame licks. */
const WISP_LIFT = 0.55;
/** Luma ramps, dark underside to lit top: soot (fire), cold slate vapour (ice). */
const SOOT: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]);
const SLATE: Gradient = g([0, '#1e2630', 1], [0.45, '#3a4a58', 1], [1, '#74889a', 1]);

/** Motes: embers (fire) or frost flecks (ice) lifted by the glyphs' energy, wandering and winking out; alpha-blended
 * with a darker body so they read on the light ground too. */
const MOTE: Record<El, Gradient> = {
  fire: g([0, '#ffe6b0', 0], [0.08, '#ffd890', 1], [0.3, '#f09a48', 1], [0.7, '#b04a1c', 0.9], [1, '#4a1a0c', 0]),
  ice: g([0, '#f2fcff', 0], [0.1, '#e4f6fb', 1], [0.45, '#a8dcf0', 0.9], [0.8, '#5e9cc0', 0.7], [1, '#3a6a8c', 0]),
  neutral: g([0, '#fafafc', 0], [0.1, '#ececf0', 1], [0.45, '#b4b4bc', 0.9], [0.8, '#74747c', 0.7], [1, '#46464c', 0]),
};
const motes: Emitter = {
  id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, lifetime: [0.9, 1.3], speed: [0.03, 0.1],
  size: [0.012, 0.018], rate: 4, bursts: [], shape: { type: 'sphere', radius: 0.42 }, space: 'world',
  velocity: [0.04, 0.7, 0], noise: { strength: 0.3, frequency: 1.4, scrollSpeed: 0.5, octaves: 2 },
  colorOverLifetime: MOTE.fire, render: { mode: 'stretched', stretch: 0.16, texture: 'spark', blend: 'alpha', intensity: 1.3 },
};

/** Spits: now and then a few short sparks (fire) or glints (ice) flick off a stroke and arc down. */
const SPIT: Record<El, Gradient> = {
  fire: g([0, '#fff2d0', 1], [0.25, '#ffc060', 1], [0.65, '#d0601c', 0.9], [1, '#5a1c0a', 0]),
  ice: g([0, '#f2fcff', 1], [0.3, '#c8f0fa', 1], [0.7, '#6ab6dc', 0.8], [1, '#2a6f9c', 0]),
  neutral: g([0, '#fafafc', 1], [0.3, '#dcdce0', 1], [0.7, '#8c8c94', 0.8], [1, '#46464c', 0]),
};
const SPIT_TIMES = [0.9, 2.3, 3.6, 5.0, 6.2, 7.3];
const SPIT_AT: [number, number, number][] = [[0.44, 0.31, 0.1], [-0.42, 0.39, 0.05], [0.02, 0.28, -0.1], [-0.46, 0.35, 0.05], [0.42, 0.35, 0.1], [0.0, 0.26, -0.1]];
const spitSeeds: Emitter[] = SPIT_TIMES.map((t, i) => em({
  id: `spit_seed${i}`, phase: 'loop', loop: true, lifetime: CL, size: 0.01, maxParticles: 1, bursts: [{ time: t, count: 1 }],
  velocity: carry(SPIT_AT[i]!, CL), colorOverLifetime: HIDDEN, render: carrierRender,
  subEmitters: [{ trigger: 'death', emitter: 'spits' }],
}));
const spits: Emitter = em({
  id: 'spits', sub: true, maxParticles: 12, lifetime: [0.3, 0.5], speed: [0.5, 0.9], size: [0.016, 0.024],
  bursts: [{ time: 0, count: 3 }], shape: { type: 'cone', angle: 50, radius: 0.02 }, velocity: [0, 0.3, 0], gravity: 2.2,
  colorOverLifetime: SPIT.fire, render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'alpha', intensity: 1.4 },
});

/** Flame licks (fire only): small tongues of the generated torch clip (blackbody ramp over its luma) catching and
 * rising off each glyph's strokes, varied in size, lean and clip frame. A hidden carrier per glyph spot keeps them
 * coming. */
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const LICK_AT: [number, number, number][] = [[-0.44, 0.3, 0.06], [0.0, 0.2, -0.09], [0.44, 0.24, 0.11]];
const lickSeeds: Emitter[] = LICK_AT.map((pos, i) => em({
  id: `lick_seed${i}`, phase: 'loop', loop: true, rate: 4 + i * 0.6, bursts: [{ time: 0, count: 2 }], lifetime: CL, size: 0.01,
  maxParticles: 4, velocity: carry(pos, CL), colorOverLifetime: HIDDEN, render: carrierRender,
  subEmitters: [{ trigger: 'death', emitter: 'licks' }],
}));
const licks: Emitter = em({
  id: 'licks', sub: true, maxParticles: 24, lifetime: [0.55, 0.85], size: [0.15, 0.24], rotation: [-8, 8],
  shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.3, 0],
  colorOverLifetime: g([0, '#ffffff', 0], [0.2, '#ffffff', 0.85], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]),
  sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.65]],
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: [0, 63] },
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'flame' },
});
const LICKS: Record<El, Gradient> = { fire: licks.colorOverLifetime, ice: HIDDEN, neutral: HIDDEN };

/** Heat haze (fire only): a faint shimmer over the glyphs, one slow quad at a time. */
const haze: Emitter = {
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 2, speed: 0, size: 1.3, rate: 1,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.2, 0],
  colorOverLifetime: g([0, '#ffffff', 0], [0.35, '#ffffff', 1], [0.75, '#ffffff', 1], [1, '#ffffff', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
};
const HAZE: Record<El, Gradient> = { fire: haze.colorOverLifetime, ice: HIDDEN, neutral: HIDDEN };

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m = { ...motes, colorOverLifetime: MOTE[el] };
  // Without flames (ice, neutral) the smoke carries more of the silhouette on the light sheet, so it gets more alpha.
  const boost = (gr: Gradient, k: number): Gradient => gr.map((key) => ({ ...key, a: Math.min(1, key.a * k) }));
  const smoke = (e: El, mat: string): Emitter[] =>
    wisps(e, mat).map((x) => x.colorOverLifetime === HIDDEN ? x
      : e === el || (el === 'neutral' && e === 'fire') ? { ...x, colorOverLifetime: el !== 'fire' ? boost(x.colorOverLifetime, 1.7) : x.colorOverLifetime }
      : { ...x, colorOverLifetime: HIDDEN });
  return [
    ...smoke('fire', 'soot'), ...smoke('ice', 'slate'),
    { ...haze, colorOverLifetime: HAZE[el] },
    ...lickSeeds, { ...licks, colorOverLifetime: LICKS[el] },
    ...KINDS.flatMap((k) => glyph(k, p)),
    ...prewarm(m, 3, 0.4), ...lifted(m, 0.4, 6),
    ...spitSeeds, { ...spits, colorOverLifetime: SPIT[el] },
  ];
};

const FIRE = build('fire');
const ICE = build('ice');
const NEUTRAL = build('neutral');
const grads = (list: Emitter[]): Record<string, Gradient> => Object.fromEntries(list.map((e) => [e.id, e.colorOverLifetime]));

/** Light over one period: uneven flicker on a slow breath, the same value at both ends. */
const light: [number, number][] = [
  [0, 0.9], [0.06, 1.05], [0.13, 0.8], [0.2, 1.0], [0.28, 0.75], [0.36, 1.1], [0.44, 0.85], [0.52, 1.0],
  [0.6, 0.7], [0.68, 1.05], [0.76, 0.82], [0.84, 1.0], [0.92, 0.8], [1, 0.9],
];

export default defineEffect({
  id: 'environment_loop/glyphs',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 3,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, ice: { gradients: grads(ICE) }, neutral: { gradients: grads(NEUTRAL) } },
  // Every material scroll is a whole number of noise tiles per loop period (k / P per second), so the loop has no seam.
  materials: {
    // Stroke: its edges waver like heat, and scrolling noise through the element ramp makes the light uneven along it
    // (hot patches, deep mid, darker charred spots), depth-faded.
    // Charred breaks: a noise dissolve eats gaps into the stroke with dark burnt edges, so it reads as a burning mark.
    burn: { nodes: [{ node: 'distortion', strength: 0.022, scale: 2.2, scroll: [0, 0.125] }, { node: 'noise', scale: 0.8, scroll: [0.125, 0.125], octaves: 3, seed: 3 }, { node: 'ramp', input: 'mask', gradient: 'element' }, { node: 'dissolve', from: 0.33, to: 0.33, edge: 0.1, edgeColor: '#1c1210' }, { node: 'soft', distance: 0.2 }] },
    // Hot line: the same waver (so it stays on the stroke), broken into burning segments by a noise dissolve.
    hot: { nodes: [{ node: 'distortion', strength: 0.022, scale: 2.2, scroll: [0, 0.125] }, { node: 'noise', scale: 0.35, scroll: [0, 0.25], octaves: 2, seed: 8 }, { node: 'dissolve', from: 0.45, to: 0.45, edge: 0.1, edgeColor: '#707070' }, { node: 'soft', distance: 0.2 }] },
    // Bleed: a lumpy, shifting glow round the glyph, never a clean disc.
    bleed: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.6, scroll: [0.125, 0.125] }, { node: 'soft', distance: 0.3 }] },
    // Flame licks: torch clip luma -> desaturated blackbody (dark red tips, orange body, yellow-white root).
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]) }, { node: 'soft', distance: 0.2 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    slate: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SLATE }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.625], source: 'noise' }] },
  },
  emitters: FIRE,
  lights: [{ id: 'glow', anchor: 'source', phase: 'loop', color: 'element', intensity: light, range: 1.4 }],
});
