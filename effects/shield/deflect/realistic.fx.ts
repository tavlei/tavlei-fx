// shield/deflect, realistic (defensive; physical, lightning): a round glances off a unit's barrier. It plays from the
// attacker (source) to the shielded unit (target); everything is aimed (local +X runs attacker to target). The barrier
// face at the target leans 20 degrees, so the round ricochets up and back toward the attacker. Anticipation: a small
// hot slug with a thin amber ribbon flies in, and the air over the barrier face wobbles faintly (one heat-haze quad).
// Impact: the barrier shows where it is struck: one refraction quad ripples out from the contact, and a broad section of
// the shell's curve through the contact shows as a soft, noise-eroded crescent sheet (dark body, impact-lit glow; no
// clean ring) that dissolves as the glow fades, under a flickering light. A soft ragged flash (textures/procedural/contact_burst.png, warped, over a
// darker torn shell) with a few hot streaks skidding up the face, and a soft white-hot core cooling over three frames. The round leaves along its new path as a hot head drawing a tapering ribbon that droops a little
// under gravity. Physical: blackbody metal sparks (alpha, cooling to dark red so they hold on a light ground) spray
// along the new path in uneven jets, fall and skip on the ground, and dark lit metal chips arc out, land, settle and
// fade; a small lit dust puff (pre-lit smoke_plume flipbook on a dark soot ramp) curls off the contact and drifts for
// the rest of the effect. Lightning: forked storm_bolt arcs crack along the face and out along the new path in
// weakening beats, blue-white crackle sparks flick off, no chips, and the puff is a thin blue-grey ozone haze (its own
// cold ramp). Defensive: medium size, muted ramps.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type V3 = [number, number, number];
type Look = {
  /** taxonomy/element.yaml ramp, dark to light (muted for the defensive tier). */
  P: readonly [string, string, string, string, string];
  /** Spark / flash cooling, hot to cold (blackbody for physical). */
  HOT: readonly [string, string, string, string];
  /** Dark warm (or cold) body under the sparks and the flash, so they read on a light ground. */
  BODY: readonly [string, string];
  /** Darker torn shell under the flash. */
  SHELL: string;
  /** Amber (or steel-blue) sheath under the incoming round, so it reads on a light ground. */
  SHEATH: string;
  /** Tint over the lit plume ramp, and its alpha scale. */
  TINT: string;
  smoke: number;
  /** The puff is warm soot dust (physical) or cold blue-grey ozone (lightning). */
  ozone: boolean;
  chips: boolean;
  arcs: boolean;
};

/** Low-saturation tier: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const y = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (y - v) * k).toString(16).padStart(2, '0')).join('');
}
const M = 0.3;
const mutes = <T extends readonly string[]>(a: T): T => a.map((c) => mute(c, M)) as unknown as T;

const PHYSICAL: Look = {
  P: mutes(['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const),
  HOT: mutes(['#fff6e6', '#f6c27a', '#d8742c', '#8a3a14'] as const),
  BODY: ['#5a2c14', '#3e2a20'],
  SHELL: '#4e3a2a',
  SHEATH: mute('#a8784a', M),
  TINT: '#fff4ea',
  smoke: 1,
  ozone: false,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: mutes(['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const),
  HOT: mutes(['#ffffff', '#a8b6f0', '#5a62b8', '#2e2c6a'] as const),
  BODY: ['#2e2c5a', '#2a2a40'],
  SHELL: '#2a2856',
  SHEATH: mute('#6a70a8', M),
  TINT: '#ffffff',
  smoke: 0.6,
  ozone: true,
  chips: false,
  arcs: true,
};

/** Neutral (the untyped fallback): white-hot to grey, the sparks cooling to a dark slate so they hold on a light
 * ground; dust like physical. */
const NEUTRAL: Look = {
  P: ['#2a2a2e', '#5c5c64', '#9a9aa2', '#d4d4da', '#f8f8fa'],
  HOT: ['#ffffff', '#9a9aa4', '#5a5a64', '#2e2e34'],
  BODY: ['#3a3a42', '#2e2e34'],
  SHELL: '#3a3a40',
  SHEATH: '#6a6a72',
  TINT: '#ffffff',
  smoke: 1,
  ozone: false,
  chips: true,
  arcs: false,
};
/** Plume brightness -> dark soot greys (the meteor recipe): shaded underside, body, lit top; never pale. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#403834', a: 1 },
  { t: 1, color: '#72685f', a: 1 },
];
/** The same for ozone (lightning): cold blue-grey slate. */
const COLD: Gradient = [
  { t: 0, color: '#1e242e', a: 1 },
  { t: 0.45, color: '#363e4c', a: 1 },
  { t: 1, color: '#66707e', a: 1 },
];
/** Bolt alpha -> colour: the glow at the channel's edge goes dark grey (a thin rim), the channel white-blue. */
const BOLT_RAMP: Gradient = [
  { t: 0, color: '#2a2c38', a: 1 }, { t: 0.3, color: '#40445c', a: 1 }, { t: 0.55, color: '#9aa8e8', a: 1 },
  { t: 0.8, color: '#e4ecff', a: 1 }, { t: 1, color: '#ffffff', a: 1 },
];
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// Geometry (aimed local frame: +X attacker to target, +Y up). The face normal leans 20 degrees up from the attacker
// direction, so the round (+X) reflects up and back at about 40 degrees above -X.
const TILT = (20 * Math.PI) / 180;
const N: V3 = [-Math.cos(TILT), Math.sin(TILT), 0];
const REFL: V3 = [r3(1 - 2 * N[0] * N[0]), r3(-2 * N[0] * N[1]), 0];
const TAN: V3 = [r3(N[1]), r3(-N[0]), 0]; // along the face, upward
/** Sprite rotation (deg) that lines a texture's long axis up with the face. */
const ROT = r3((Math.atan2(TAN[1], TAN[0]) * 180) / Math.PI - 90);
const scale = (v: V3, k: number): V3 => [r3(v[0] * k), r3(v[1] * k), r3(v[2] * k)];
const add = (a: V3, b: V3): V3 => [r3(a[0] + b[0]), r3(a[1] + b[1]), r3(a[2] + b[2])];
/** A direction rotated `deg` degrees (counter-clockwise, in the XY plane) from `v`, at speed `s`. */
const turn = (v: V3, deg: number, s: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [r3((v[0] * Math.cos(a) - v[1] * Math.sin(a)) * s), r3((v[0] * Math.sin(a) + v[1] * Math.cos(a)) * s), 0];
};

/** Effect seconds: the round meets the barrier (rig: 2 m from source to target). */
const HIT = 0.16;
const IN_V = r3(2 / HIT);
const DUR = 1.8;
/** The shell round the unit: its radius and the screen angle of the contact seen from its centre (behind the face). */
const SHELL_R = 1.1;
const RIM_DEG = r3((Math.atan2(N[1], N[0]) * 180) / Math.PI);
const CARRY = 0.02;

const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const WHITE = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

const build = (L: Look): Emitter[] => {
  const { P, HOT, BODY } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  const s = L.smoke;

  /** A ribbon drawn behind one moving particle; width runs head (0) to tail (1). */
  const trail = (tail: number, width: [number, number][]) => ({
    lifetime: tail, width, colorOverTrail: WHITE([0, 1], [0.6, 0.6], [1, 0]), minVertexDistance: 0,
  });

  /** One jet of hot sparks thrown along the new path, drooping and skipping on the ground. */
  const jet = (id: string, deg: number, v: number, count: number, time: number, life: [number, number]): Emitter[] => {
    const common = {
      ...at, maxParticles: count + 4, bursts: [{ time, count }], lifetime: life, speed: [0.3, 1.3] as [number, number],
      shape: { type: 'sphere' as const, radius: 0.04 }, space: 'world' as const, velocity: turn(REFL, deg, v), gravity: 7,
      collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
      sizeOverLifetime: [[0, 1], [1, 0.5]] as [number, number][],
    };
    return [{
      ...common, id, size: [0.03, 0.046],
      colorOverLifetime: g([0, HOT[0], 1], [0.15, HOT[1], 1], [0.45, HOT[2], 1], [0.8, HOT[3], 0.8], [1, HOT[3], 0]),
      render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
    }];
  };

  /** One beat of arcs: forked channels cracking out from the contact along a direction (lightning only). */
  const arcs = (id: string, time: number, count: number, peak: number, vel: V3, size: [number, number]): Emitter => ({
    ...at, id, maxParticles: count + 2, bursts: [{ time, count }],
    lifetime: [0.07, 0.11], speed: [0.2, 0.7], size,
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: vel,
    colorOverLifetime: g([0, P[4], on(L.arcs, peak)], [0.3, P[3], on(L.arcs, 0.9 * peak)], [0.6, P[4], on(L.arcs, 0.75 * peak)], [1, P[3], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: { mode: 'stretched', stretch: 0.1, texture: BOLT, blend: 'alpha', intensity: 1.5, material: 'bolt', order: 1 },
  });

  /** Lit dust (or ozone) puff: pre-lit plume sprites, each growing, turning and drifting off on its own. */
  const plume = (id: string, o: Pick<Emitter, 'bursts' | 'lifetime' | 'size' | 'velocity'>, a0: number, cold: boolean): Emitter => {
    const a = cold === L.ozone ? a0 : 0;
    return {
    ...at, id, maxParticles: 6, speed: [0.05, 0.2], rotation: cold ? [-80, 80] : [-30, 30], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: -0.08,
    ...(cold ? { noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 as const } } : {}),
    colorOverLifetime: g([0, L.TINT, 0], [0.08, L.TINT, a * s], [0.5, L.TINT, 0.7 * a * s], [0.85, L.TINT, 0.3 * a * s], [1, L.TINT, 0]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.6]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1, ...(cold ? { startFrame: [0, 20] as [number, number] } : {}) },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: cold ? 'ozone' : 'plume', order: -1 },
    ...o,
  };
  };

  return [
    // ---- residue: the lit puff curling off the contact, behind everything, the longest layer ----
    ...[false, true].flatMap((cold) => [
      plume(cold ? 'ozone' : 'puff', {
        bursts: [{ time: 0.04, count: 2 }, { time: 0.14, count: 1 }, { time: 0.26, count: 1 }],
        lifetime: [1.35, 1.6], size: cold ? [0.22, 0.62] : [0.32, 0.55], velocity: add(scale(REFL, 0.4), [0, 0.14, 0]),
      }, 0.6, cold),
      plume(cold ? 'ozone_low' : 'puff_low', {
        bursts: [{ time: 0.08, count: 1 }, { time: 0.2, count: 1 }],
        lifetime: [1.0, 1.3], size: cold ? [0.18, 0.5] : [0.28, 0.42], velocity: turn(REFL, 30, 0.5),
      }, 0.5, cold),
    ]),
    // ---- anticipation: the air over the barrier face wobbles faintly as the round closes ----
    {
      ...one, id: 'haze', phase: 'anticipation', lifetime: 0.75, size: 1.0, bursts: [{ time: 0.02, count: 1 }], space: 'world',
      colorOverLifetime: WHITE([0, 0], [0.15, 0.7], [0.3, 1], [1, 0]),
      sizeOverLifetime: [[0, 0.8], [0.25, 1], [1, 1.15]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
    },
    // ---- anticipation: the incoming round, a small hot slug drawing a thin amber ribbon, dies on the face ----
    {
      ...one, id: 'round_sheath', phase: 'anticipation', anchor: 'source', lifetime: HIT, size: 0.11, space: 'world',
      velocity: [IN_V, 0, 0],
      trail: trail(0.45, [[0, 0.6], [0.15, 1], [0.6, 0.5], [1, 0.1]]),
      colorOverLifetime: g([0, BODY[0], 0], [0.2, L.SHEATH, 0.9], [1, L.SHEATH, 0.9]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      ...one, id: 'round', phase: 'anticipation', anchor: 'source', lifetime: HIT, size: 0.05, space: 'world',
      velocity: [IN_V, 0, 0],
      colorOverLifetime: g([0, P[4], 0], [0.15, P[4], 1], [1, P[4], 1]),
      render: { mode: 'stretched', stretch: 0.018, texture: 'spark', blend: 'additive', intensity: 2.6, order: 2 },
    },
    // ---- impact: chips (physical): dark lit metal fragments arcing out, landing, settling, fading and shrinking ----
    {
      ...at, id: 'chips', maxParticles: 10, bursts: [{ time: 0.01, count: 8 }],
      lifetime: [0.85, 1.05], speed: [0.4, 1.1], size: [0.06, 0.1], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: turn(REFL, -18, 2.2), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.8, lifetimeLoss: 0 },
      colorOverLifetime: g([0, '#c4c0ba', on(L.chips, 1)], [0.1, '#9a9794', on(L.chips, 1)], [0.45, '#6c6a68', on(L.chips, 1)], [0.7, '#6c6a68', on(L.chips, 0.45)], [1, '#6c6a68', 0]),
      sizeOverLifetime: [[0, 1], [0.55, 1], [1, 0.5]],
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
    },
    // ---- impact: the barrier shows where it is struck: the air of the shell ripples out from the contact, and the
    // face is lit by the hit as a soft, ragged patch of a few overlapping noise-eroded blobs spread along the face
    // (no ring, no ellipse), fading over three sampled frames; a faint darker body keeps it on a light ground ----
    {
      ...one, id: 'ripple', lifetime: 0.5, size: 1.1, rotation: [0, 360], space: 'world',
      colorOverLifetime: WHITE([0, 1], [0.5, 0.7], [1, 0]),
      sizeOverLifetime: [[0, 0.5], [0.4, 1.1], [1, 1.5]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ripple' },
    },
    // the barrier itself: a broad section of the shell's curve through the contact (a crescent mesh round the shell's
    // centre behind the face, soft-masked so it is brightest at the contact and fades out along the curve, noise-eroded
    // so it is a broken, uneven sheet, never a clean ring): a faint dark body under an impact-lit glow, waking with the
    // hit, widening a little and dissolving over three frames
    {
      ...one, id: 'shell_carrier', lifetime: CARRY, size: 0.01, space: 'world', velocity: scale(N, -SHELL_R / CARRY),
      colorOverLifetime: WHITE([0, 0], [1, 0]),
      subEmitters: [{ trigger: 'death', emitter: 'rim_body' }, { trigger: 'death', emitter: 'rim' }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    ...(['rim_body', 'rim'] as const).map((id, k): Emitter => ({
      sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, id, lifetime: k === 0 ? 0.5 : 0.45, size: 1, space: 'world', rotation3d: [90, RIM_DEG, 0],
      colorOverLifetime: k === 0
        ? g([0, L.SHELL, 1], [0.4, L.SHELL, 0.8], [1, L.SHELL, 0])
        : g([0, HOT[0], 1], [0.25, HOT[1], 0.9], [0.58, P[3], 0.52], [1, P[2], 0]),
      sizeOverLifetime: [[0, 0.97], [1, 1.03]],
      render: {
        mode: 'mesh', mesh: { procedural: 'crescent', radius: SHELL_R + (k === 0 ? 0.03 : 0), width: k === 0 ? 0.26 : 0.17, arc: k === 0 ? 132 : 126, segments: 48 },
        texture: { file: 'textures/toon/solid.png' }, blend: k === 0 ? 'alpha' : 'additive', intensity: k === 0 ? 1 : 1.15, cull: 'none', material: 'rim',
        ...(k === 0 ? {} : { order: 1 }),
      },
    })),
    // ---- impact: the flash, a ragged burst turned to the face over a darker torn shell ----
    {
      ...one, id: 'shell', lifetime: 0.36, size: 1.15, rotation: [ROT - 12, ROT + 12], space: 'world',
      colorOverLifetime: g([0, L.SHELL, 1], [0.5, L.SHELL, 0.8], [1, P[1], 0]),
      sizeOverLifetime: [[0, 0.8], [0.15, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1 },
    },
    // the ricochet: the round leaves along its new path, a hot head drawing a tapering ribbon that droops a little
    {
      ...one, id: 'ricochet_sheath', lifetime: 0.42, size: 0.26, space: 'world', velocity: scale(REFL, 4.6), gravity: 4.5,
      trail: trail(0.6, [[0, 0.6], [0.12, 1], [0.6, 0.45], [1, 0.05]]),
      colorOverLifetime: g([0, BODY[0], 0.9], [0.5, BODY[0], 0.7], [1, BODY[1], 0]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      ...one, id: 'ricochet', lifetime: 0.42, size: 0.11, space: 'world', velocity: scale(REFL, 4.6), gravity: 4.5,
      trail: trail(0.5, [[0, 0.8], [0.1, 1], [0.5, 0.5], [1, 0]]),
      colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [0.7, HOT[2], 0.8], [1, HOT[3], 0]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
    },
    // sparks: uneven jets along the new path (a long main jet, a steep one, a short low one skidding off the face)
    ...jet('sparks', -6, 3.6, 16, 0, [0.35, 0.7]),
    ...jet('sparks_high', -30, 3.0, 8, 0.02, [0.3, 0.5]),
    ...jet('sparks_low', 35, 2.4, 8, 0.04, [0.2, 0.35]),
    // arcs (lightning): forked channels crack along the face and out along the new path in weakening beats
    arcs('arcs', 0, 4, 1, scale(REFL, 3), [0.38, 0.48]),
    arcs('arcs_face', 0.02, 3, 0.9, scale(TAN, 2.4), [0.3, 0.4]),
    arcs('arcs2', 0.17, 3, 0.8, scale(TAN, -2.2), [0.3, 0.38]),
    arcs('arcs3', 0.33, 2, 0.6, turn(REFL, -15, 2.6), [0.26, 0.34]),
    arcs('arcs4', 0.48, 2, 0.4, scale(TAN, 2), [0.22, 0.3]),
    // the glint: a few short hot streaks skidding up the face for a frame or two
    {
      ...at, id: 'skid', maxParticles: 6, bursts: [{ time: 0, count: 4 }], lifetime: [0.08, 0.16], speed: [0.2, 1],
      size: [0.03, 0.045], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: scale(TAN, 3.2),
      colorOverLifetime: g([0, HOT[0], 0.9], [0.4, HOT[1], 0.8], [1, HOT[2], 0]),
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2, order: 2 },
    },
    {
      ...one, id: 'flash', lifetime: 0.28, size: 1.25, rotation: [ROT - 25, ROT + 25], space: 'world',
      colorOverLifetime: g([0, P[4], 0.9], [0.3, HOT[1], 0.75], [0.65, HOT[2], 0.4], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 0.75], [0.12, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.1, material: 'glow', order: 2 },
    },
    {
      // the white-hot contact point, cooling to a dull ember over three frames
      ...one, id: 'core', lifetime: 0.38, size: 0.5, rotation: [0, 360], space: 'world',
      colorOverLifetime: g([0, '#ffffff', 1], [0.2, P[4], 0.9], [0.45, HOT[1], 0.6], [0.75, HOT[2], 0.35], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [0.2, 0.85], [1, 0.45]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, material: 'glow', order: 2 },
    },
  ];
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'shield/deflect',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HIT },
    { name: 'impact', start: HIT, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, lightning: { gradients: grads(LIGHTNING) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  materials: {
    // Plume: the pre-lit atlas, frame-blended; its brightness picks dark soot greys; depth-faded.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    ozone: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD }, { node: 'soft', distance: 0.3 }] },
    // Bolt: the channel's own alpha picks white-blue in the core and a thin dark-grey rim at the glow's edge.
    bolt: { nodes: [{ node: 'ramp', input: 'alpha', gradient: BOLT_RAMP }] },
    // Cloud: a soft streak warped and eaten by noise into a ragged, uneven sheen (never a clean band).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 1.4, scroll: [0.05, 0.08] },
      { node: 'noise', scale: 1.1, scroll: [0.04, 0.06], octaves: 3, seed: 9 },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.3, edgeColor: '#6a6460' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flare: the burst warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.12, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.4 }] },
    // Rim: the shell's glow warped and eaten by noise into a broken, uneven sheet; depth-faded.
    rim: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 2.5, scroll: [0.2, 0] },
      { node: 'noise', scale: 3, scroll: [0.3, 0], octaves: 3, seed: 21 },
      { node: 'dissolve', from: 0.05, to: 0.55, edge: 0.3, edgeColor: '#5a5450' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Ripple: the barrier's shell bending the view as the hit spreads (one quad, stronger than the haze).
    ripple: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.03, scale: 2.2, scroll: [0, 0.8], source: 'noise' }] },
    // Glow: soft hot light warped and noisy, no erosion (no dark specks), so the flash has no sharp rays.
    glow: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  lights: [{ id: 'glance', anchor: 'target', phase: 'impact', color: '#efe2d0', intensity: [[0, 2.6], [0.06, 1.0], [0.12, 2.2], [0.2, 0.6], [0.28, 1.5], [0.38, 0.4], [0.48, 0.9], [0.6, 0.15], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 26, seconds: 0.08 }] },
});
