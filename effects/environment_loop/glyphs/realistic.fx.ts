// environment_loop/glyphs, realistic (fire, ice; idle): runes of burned light floating and drifting slowly up in the
// air, lighting what is near. Each glyph is the toon rune masks (textures/toon/rune_*) treated as light, not vector UI:
// a stroke of uneven, mottled colour (scrolling noise through the element ramp, with darker charred patches) whose
// edges waver like heat over it, a broken near-white hot line along its centre (noise-dissolved, so it burns in
// segments), and a soft lumpy glow bleeding round it; the glyph light reaches the ground through the dynamic light
// (no decal: the glyphs float). Motivated secondaries: fire: embers and a few sparks spitting off the strokes, thin soot
// wisps curling up (pre-lit smoke_column_a/b on a dark soot tint) and a faint heat haze; ice: frost flecks, a few cold
// glints and thin cold vapour wisps. A light breathes and flickers with the glyphs.
// Seamless loop: one loop phase of P s. Every glyph slot is a hidden carrier fired at a fixed time each period; at its
// death it spawns the glyph's layers at one spot, so they stay stacked. Each kind has one slot that crosses the period
// end; a t = 0 carrier spawns that glyph at the age it would have then, so frame 1 matches the last frame. Steady
// streams are prewarmed by carriers that place particles of each age where they would be. Idle tier: small, muted.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'ice';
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
const LIFE = 5.2;
const VY = 0.08;
const SIZE = 0.46;
/** Glyph slots spread sideways by this factor; slot spots and times keep live glyphs apart over the whole loop. */
const SPREAD = 1.35;
/** Carrier life: it fires its death sub emitters a few steps after its burst. */
const CL = 0.05;
/** Glyph size over life: kindles a touch small, settles to full size, holds, flares a little and burns down. */
const GROW: Curve = [[0, 0.7], [0.12, 1], [0.86, 1], [0.93, 1.06], [1, 0.75]];

/** Per-glyph flicker of the light: uneven beats while it burns, a fade in and a burn out. `k` shifts the beats. */
const flicker = (c: string, a: number, k: number): Gradient => {
  const beats = [0.82, 1, 0.7, 0.95, 0.62, 1, 0.78, 0.9, 0.66, 1];
  const keys: [number, string, number][] = [[0, c, 0], [0.1, c, a]];
  for (let i = 0; i < 5; i++) keys.push([0.2 + i * 0.15, c, a * beats[(i + k) % beats.length]!]);
  keys.push([1, c, 0]);
  return g(...keys);
};

type Rune = 'dagaz' | 'jera' | 'othala';
/** A glyph slot: born at time `t` (s into the period) at `x`, `y`, `z` (m from the source). */
type Slot = { t: number; x: number; y: number; z: number };
/** `early` ends inside the period; `late` crosses its end (and so also lives at t = 0). */
type Kind = { rune: Rune; tilt: number; vx: number; k: number; early: Slot; late: Slot };
const KINDS: Kind[] = [
  { rune: 'jera', tilt: 9, vx: 0.018, k: 0, early: { t: 0.2, x: 0.37, y: 0.3, z: 0.1 }, late: { t: 4.1, x: 0.29, y: 0.29, z: -0.1 } },
  { rune: 'dagaz', tilt: -7, vx: -0.02, k: 3, early: { t: 1.5, x: -0.39, y: 0.41, z: 0.05 }, late: { t: 5.4, x: -0.41, y: 0.39, z: 0.15 } },
  { rune: 'othala', tilt: 5, vx: 0.012, k: 6, early: { t: 2.8, x: -0.05, y: 0.23, z: -0.12 }, late: { t: 6.7, x: 0.08, y: 0.26, z: 0.0 } },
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
  bleed: (p, k) => flicker(p[2], p === RAMPS.ice ? 0.055 : 0.09, k + 1),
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
/** Wisps: thin columns of smoke (fire) or cold vapour (ice) rising off the glyphs, few and slow, growing and leaning. */
const wisp = (id: string, tex: typeof COLUMN_A | typeof COLUMN_B, c: Gradient): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: [3.4, 4.0], speed: [0.01, 0.04],
  size: [0.55, 0.75], rate: 0.45, bursts: [], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.32 }, space: 'world',
  velocity: [0.05, 0.16, 0], noise: { strength: 0.03, frequency: 0.5, scrollSpeed: 0.2, octaves: 1 },
  colorOverLifetime: c, sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.45]],
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
});
/** The pre-lit column's greys times a dark tint: soot (fire), cold blue-grey vapour (ice). Never pale. */
const WISP: Record<El, Gradient> = {
  fire: g([0, '#6e625c', 0], [0.15, '#6e625c', 0.48], [0.6, '#625852', 0.34], [1, '#5a504a', 0]),
  ice: g([0, '#5e7e9c', 0], [0.15, '#5e7e9c', 0.52], [0.6, '#56748f', 0.4], [1, '#52708a', 0]),
};

/** Motes: embers (fire) or frost flecks (ice) lifted by the glyphs' energy, wandering and winking out; alpha-blended
 * with a darker body so they read on the light ground too. */
const MOTE: Record<El, Gradient> = {
  fire: g([0, '#ffe6b0', 0], [0.08, '#ffd890', 1], [0.3, '#f09a48', 1], [0.7, '#b04a1c', 0.9], [1, '#4a1a0c', 0]),
  ice: g([0, '#f2fcff', 0], [0.1, '#e4f6fb', 1], [0.45, '#a8dcf0', 0.9], [0.8, '#5e9cc0', 0.7], [1, '#3a6a8c', 0]),
};
const motes: Emitter = {
  id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, lifetime: [1.8, 2.6], speed: [0.03, 0.1],
  size: [0.024, 0.036], rate: 4, bursts: [], shape: { type: 'sphere', radius: 0.42 }, space: 'world',
  velocity: [0.04, 0.26, 0], noise: { strength: 0.35, frequency: 1.4, scrollSpeed: 0.5, octaves: 2 },
  colorOverLifetime: MOTE.fire, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
};

/** Spits: now and then a few short sparks (fire) or glints (ice) flick off a stroke and arc down. */
const SPIT: Record<El, Gradient> = {
  fire: g([0, '#fff2d0', 1], [0.25, '#ffc060', 1], [0.65, '#d0601c', 0.9], [1, '#5a1c0a', 0]),
  ice: g([0, '#f2fcff', 1], [0.3, '#c8f0fa', 1], [0.7, '#6ab6dc', 0.8], [1, '#2a6f9c', 0]),
};
const SPIT_TIMES = [0.9, 2.3, 3.6, 5.0, 6.2, 7.3];
const SPIT_AT: [number, number, number][] = [[-0.38, 0.6, 0.1], [0.28, 0.5, 0.05], [-0.05, 0.42, -0.1], [-0.26, 0.38, -0.1], [0.12, 0.6, 0.15], [0.45, 0.48, 0]];
const spitSeeds: Emitter[] = SPIT_TIMES.map((t, i) => em({
  id: `spit_seed${i}`, phase: 'loop', loop: true, lifetime: CL, size: 0.01, maxParticles: 1, bursts: [{ time: t, count: 1 }],
  velocity: carry(SPIT_AT[i]!, CL), colorOverLifetime: HIDDEN, render: carrierRender,
  subEmitters: [{ trigger: 'death', emitter: 'spits' }],
}));
const spits: Emitter = em({
  id: 'spits', sub: true, maxParticles: 12, lifetime: [0.3, 0.5], speed: [0.5, 0.9], size: [0.016, 0.024],
  bursts: [{ time: 0, count: 3 }], shape: { type: 'cone', angle: 50, radius: 0.02 }, velocity: [0, 0.3, 0], gravity: 2.2,
  colorOverLifetime: SPIT.fire, render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4 },
});

/** Heat haze (fire only): a faint shimmer over the glyphs, one slow quad at a time. */
const haze: Emitter = {
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 2, speed: 0, size: 1.3, rate: 1,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.2, 0],
  colorOverLifetime: g([0, '#ffffff', 0], [0.35, '#ffffff', 1], [0.75, '#ffffff', 1], [1, '#ffffff', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
};
const HAZE: Record<El, Gradient> = { fire: haze.colorOverLifetime, ice: HIDDEN };

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const wa = wisp('wisp_a', COLUMN_A, WISP[el]);
  const wb = { ...wisp('wisp_b', COLUMN_B, WISP[el]), rate: 0.35, bursts: [{ time: 1.2, count: 1 }] };
  const m = { ...motes, colorOverLifetime: MOTE[el] };
  return [
    ...prewarm(wa, 3, 0.3), ...lifted(wa, 0.3, 3),
    ...prewarm(wb, 3, 0.35), ...lifted(wb, 0.35, 3),
    { ...haze, colorOverLifetime: HAZE[el] },
    ...KINDS.flatMap((k) => glyph(k, p)),
    ...prewarm(m, 3, 0.4), ...lifted(m, 0.4, 6),
    ...spitSeeds, { ...spits, colorOverLifetime: SPIT[el] },
  ];
};

const FIRE = build('fire');
const ICE = build('ice');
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
  elements: { fire: { gradients: grads(FIRE) }, ice: { gradients: grads(ICE) } },
  materials: {
    // Stroke: its edges waver like heat, and scrolling noise through the element ramp makes the light uneven along it
    // (hot patches, deep mid, darker charred spots), depth-faded.
    burn: { nodes: [{ node: 'distortion', strength: 0.022, scale: 2.2, scroll: [0.03, 0.06] }, { node: 'noise', scale: 0.45, scroll: [0.02, 0.05], octaves: 2, seed: 3 }, { node: 'ramp', input: 'mask', gradient: 'element' }, { node: 'soft', distance: 0.2 }] },
    // Hot line: the same waver (so it stays on the stroke), broken into burning segments by a noise dissolve.
    hot: { nodes: [{ node: 'distortion', strength: 0.022, scale: 2.2, scroll: [0.03, 0.06] }, { node: 'noise', scale: 0.35, scroll: [0.03, 0.04], octaves: 2, seed: 8 }, { node: 'dissolve', from: 0.36, to: 0.36, edge: 0.12, edgeColor: '#707070' }, { node: 'soft', distance: 0.2 }] },
    // Bleed: a lumpy, shifting glow round the glyph, never a clean disc.
    bleed: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.6, scroll: [0.05, 0.08] }, { node: 'soft', distance: 0.3 }] },
    wisp: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: FIRE,
  lights: [{ id: 'glow', anchor: 'source', phase: 'loop', color: 'element', intensity: light, range: 2.2 }],
});
