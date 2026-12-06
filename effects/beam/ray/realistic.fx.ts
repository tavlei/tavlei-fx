// beam/ray, realistic (damage; fire and lightning): a broad sustained ray from the caster to the target. Each element
// has its own body; the other element's layers stay at zero alpha.
//
// Fire: a roaring stream of flame. Anticipation: flame licks gather and curl on the hand. Release: the flame front
// rolls out from the hand and lands on the target with a ragged white-yellow flash. Hold: lumpy flame puffs stream
// from the hand to the target, widening and cooling as they go (white-yellow, orange, dull red), round a hot flowing
// core; on the target the flames splash up and back, embers ride the heat up and a dark soot plume climbs off it.
// Dissipation: the stream stops at the hand, the last puffs land and burn out; the smoke lingers about two seconds.
//
// Lightning: a crackling discharge. Anticipation: sparks jump and crawl on the hand. Release: several bolts strike at
// once with a cold-white flash on the target. Hold: a faint ionised channel holds the line while jagged bolts keep
// re-striking along it (each a ribbon drawn by a fast, noise-shaken particle), the target crackles with short hot
// sparks that fall and skip, and thin grey ozone smoke rises. Dissipation: the strikes thin to a last few, sparks drip
// off and the smoke fades.
//
// No rings, no discs. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'lightning', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, a: 0 }));

const SPAN = 1.96;
const T_REL = 0.36;
const T_IMP = 0.6;
const T_HOLD = 0.74;
const T_OFF = 1.9;
const T_LINGER = 2.3;
const END = 3.4;
/** Flame stream speed (m/s): a puff crosses the 2 m span in its lifetime. */
const V = 8;

const fireLook = (p: Palette): Record<string, Gradient> => {
  // Desaturated blackbody: white-yellow, gold, orange, dull red, then soot.
  const flame = g([[0, p[4], 0.45], [0.15, '#f2c48a', 0.6], [0.45, '#d0784a', 0.55], [0.75, '#7a4630', 0.38], [1, '#4a3c36', 0]]);
  return {
    f_gather: g([[0, p[3], 0], [0.3, p[4], 1], [0.7, p[3], 0.9], [1, p[2], 0]]),
    f_gather_hot: g([[0, p[3], 0], [0.5, p[4], 0.8], [1, p[4], 1]]),
    f_stream: flame,
    f_stream_off: g([[0, p[4], 0.35], [0.15, '#f2c48a', 0.45], [0.45, '#d0784a', 0.4], [0.75, '#7a4630', 0.25], [1, '#4a3c36', 0]]),
    f_front: flame,
    f_front_b: flame,
    f_stream_hot: g([[0, '#ffffff', 0.7], [0.3, p[4], 0.55], [0.7, p[3], 0.25], [1, p[2], 0]]),
    f_core: g([[0, '#ffd8a0', 0.8], [1, '#ffd8a0', 0.8]]),
    f_core_hot: g([[0, '#fff6e6', 1], [1, '#fff6e6', 1]]),
    f_core_off: g([[0, '#fff6e6', 0.9], [0.5, p[3], 0.4], [1, p[2], 0]]),
    f_splash: g([[0, p[4], 0.9], [0.2, p[3], 0.9], [0.5, p[2], 0.7], [0.8, '#6a3a26', 0.4], [1, '#3a2e2a', 0]]),
    f_flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [0.7, p[3], 0.5], [1, p[2], 0]]),
    f_flash_back: g([[0, p[4], 1], [0.2, p[3], 0.95], [0.5, p[2], 0.8], [0.8, '#7a3418', 0.4], [1, '#3a2a24', 0]]),
    f_embers: g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    f_smoke: g([[0, '#4a403a', 0], [0.1, '#4a403a', 0.75], [0.5, '#56504c', 0.55], [1, '#625e5c', 0]]),
    f_smoke_late: g([[0, '#4a403a', 0], [0.1, '#4a403a', 0.6], [0.5, '#56504c', 0.45], [1, '#625e5c', 0]]),
    f_scorch: g([[0, p[3], 1], [0.15, p[2], 0.95], [0.4, '#7a2a10', 0.85], [0.75, '#2e2220', 0.6], [1, '#2a201c', 0]]),
  };
};

const lightningLook = (p: Palette): Record<string, Gradient> => ({
  l_charge: g([[0, p[1], 0], [0.5, p[1], 0.6], [1, p[2], 0.8]]),
  l_jumps: g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]]),
  l_channel: g([[0, p[3], 0.5], [1, p[3], 0.5]]),
  l_thread: g([[0, '#f4f8ff', 1], [1, '#f4f8ff', 1]]),
  l_sheath: g([[0, '#3a5ad8', 0.9], [1, '#3a5ad8', 0.9]]),
  l_sheath_off: g([[0, '#3a5ad8', 0.9], [0.45, '#3a5ad8', 0.4], [1, '#3a5ad8', 0]]),
  l_thread_off: g([[0, '#f4f8ff', 1], [0.4, '#cfe0ff', 0.5], [1, '#8fa8ff', 0]]),
  l_air: g([[0, '#ffffff', 0.7], [1, '#ffffff', 0.7]]),
  l_air_off: g([[0, '#ffffff', 0.7], [1, '#ffffff', 0]]),
  l_sheath_strike: g([[0, '#3a5ad8', 0.95], [0.6, '#3a5ad8', 0.85], [1, '#3a5ad8', 0]]),
  l_bolts: g([[0, '#ffffff', 1], [0.3, p[3], 1], [0.65, '#4a5ad0', 0.95], [1, '#3a4cc0', 0]]),
  l_bolts_wide: g([[0, '#4a5ad0', 0.2], [0.6, '#3a4cc0', 0.12], [1, '#3a4cc0', 0]]),
  l_strike: g([[0, p[4], 1], [0.5, p[3], 1], [0.8, '#5148c8', 0.9], [1, '#5148c8', 0]]),
  l_strike_main: g([[0, '#ffffff', 1], [0.7, p[4], 1], [1, p[3], 0]]),
  l_strike_glow: g([[0, p[3], 0.7], [1, p[2], 0]]),
  l_bolts_off: g([[0, p[3], 0.9], [0.7, p[2], 0.8], [1, p[2], 0]]),
  l_flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.85], [0.7, p[3], 0.4], [1, p[2], 0]]),
  l_flash_back: g([[0, p[0], 0.9], [0.5, p[1], 0.5], [1, p[0], 0]]),
  l_hit_glow: g([[0, '#5a50d0', 0.9], [1, '#5a50d0', 0.9]]),
  l_hit_hot: g([[0, p[4], 1], [1, p[4], 1]]),
  l_crackle: g([[0, '#ffffff', 1], [0.2, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
  l_drips: g([[0, p[4], 1], [0.3, p[3], 1], [0.8, p[2], 0.8], [1, p[1], 0]]),
  l_smoke: g([[0, '#40424e', 0], [0.12, '#40424e', 0.8], [0.5, '#50525c', 0.5], [1, '#5a5c64', 0]]),
  l_scorch: g([[0, p[3], 0.9], [0.2, p[2], 0.8], [0.5, '#2e2c40', 0.7], [1, '#24222c', 0]]),
});

const FIRE = fireLook(RAMPS.fire);
const LIGHTNING = lightningLook(RAMPS.lightning);
const ELEMENTS = {
  fire: { ...FIRE, ...Object.fromEntries(Object.entries(LIGHTNING).map(([k, v]) => [k, off(v)])) },
  lightning: { ...LIGHTNING, ...Object.fromEntries(Object.entries(FIRE).map(([k, v]) => [k, off(v)])) },
};

const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: SPAN, segments: 24 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const blink = { loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4, lifetime: 1 / 30 + 0.012, speed: 0 };

/** Flame puffs streaming from the hand to the target in the aimed frame, widening as they cool. */
const stream = (id: string, phase: 'release' | 'impact' | 'hold', rate: number, burst: number, size: [number, number], blend: 'alpha' | 'additive', intensity: number, order?: number): Emitter => ({
  id, phase, anchor: 'source', aim: true, loop: true, rate, bursts: burst ? [{ time: 0, count: burst }] : [], maxParticles: 90,
  lifetime: [2 / V - 0.015, 2 / V + 0.015], speed: [0, 0.25], size, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [V, 0, 0], colorOverLifetime: [],
  noise: { strength: 0.06, frequency: 4, scrollSpeed: 1.5, octaves: 2 },
  sizeOverLifetime: [[0, 0.3], [0.5, 0.8], [1, 1.25]],
  render: { mode: 'billboard', texture: 'soft_circle', blend, intensity, material: 'flame', ...(order ? { order } : {}) },
});

/** Lightning bolts: a fast particle shaken by noise crosses the span in its life and draws a ribbon of its whole path.
 * World space (a local trail pins the particle to its origin), so the velocity is the rig's aim (+X). */
const bolts = (id: string, phase: 'release' | 'impact' | 'hold' | 'dissipation', rate: number, burst: number, width: number, blend: 'alpha' | 'additive', intensity: number): Emitter => ({
  id, phase, anchor: 'source', aim: true, loop: phase === 'hold' || phase === 'dissipation', rate, bursts: burst ? [{ time: 0, count: burst }] : [], maxParticles: 24,
  lifetime: [0.115, 0.125], speed: 0, size: width, shape: { type: 'point' }, space: 'world', velocity: [2 / 0.12, 0, 0],
  noise: { strength: 0.2, frequency: 80, scrollSpeed: 4, octaves: 2 }, colorOverLifetime: [],
  trail: { lifetime: 1, width: [[0, 0.5], [0.5, 1], [1, 0.6]], colorOverTrail: g([[0, '#ffffff', 0.4], [0.3, '#ffffff', 1], [1, '#ffffff', 1]]), minVertexDistance: 0.1 },
  render: { mode: 'billboard', texture: 'soft_circle', blend, intensity },
});

const emitters: Emitter[] = [
  // ---- residue under everything: smoke and the scorched spot on the target ----
  {
    id: 'f_smoke', phase: 'hold', anchor: 'target', loop: true, rate: 12, bursts: [{ time: 0, count: 2 }], maxParticles: 36,
    lifetime: [1.4, 1.7], speed: [0.1, 0.3], size: [0.55, 0.75], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [-0.15, 0.75, 0], colorOverLifetime: [], noise: { strength: 0.3, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'f_smoke_late', phase: 'dissipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 3 }, { time: 0.2, count: 3 }], maxParticles: 8,
    lifetime: [0.9, 1.1], speed: [0.1, 0.3], size: [0.55, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [-0.1, 0.6, 0], colorOverLifetime: [], noise: { strength: 0.3, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'l_smoke', phase: 'hold', anchor: 'target', loop: true, rate: 8, bursts: [{ time: 0, count: 1 }], maxParticles: 24,
    lifetime: [1.3, 1.6], speed: [0.05, 0.2], size: [0.35, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.1, 0.5, 0], colorOverLifetime: [], noise: { strength: 0.3, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'f_scorch', phase: 'dissipation', anchor: 'target', ...one(), lifetime: 1.1, size: 0.34, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud', order: -1 },
  },
  {
    id: 'l_scorch', phase: 'dissipation', anchor: 'target', ...one(), lifetime: 0.9, size: 0.26, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud', order: -1 },
  },
  // ---- fire: gather, stream, front, core, splash, flash, embers ----
  {
    id: 'f_gather', phase: 'anticipation', anchor: 'source', loop: true, rate: 30, bursts: [], maxParticles: 16,
    lifetime: [0.18, 0.26], speed: [-1.8, -1.1], size: [0.035, 0.05], shape: { type: 'sphere', radius: 0.32 },
    space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 0.7]],
    // Hot streaks drawn in toward the hand, not round puffs.
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1.5 },
  },
  {
    id: 'f_gather_hot', phase: 'anticipation', anchor: 'source', ...one(), lifetime: T_REL, size: 0.3,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 1 },
  },
  stream('f_stream', 'hold', 240, 0, [0.48, 0.62], 'alpha', 1.3),
  // The front licks out as stretched tongues, not round dots.
  { ...stream('f_front', 'release', 240, 6, [0.3, 0.42], 'alpha', 1.35), render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.35, material: 'flame' } },
  stream('f_front_b', 'impact', 240, 0, [0.48, 0.6], 'alpha', 1.35),
  {
    id: 'f_core', phase: 'hold', ...along, ...blink, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.035), texture: 'disc', blend: 'additive', intensity: 1.4, material: 'flow' },
  },
  {
    // The continuous white-hot thread through the middle of the stream.
    id: 'f_core_hot', phase: 'hold', ...along, ...blink, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.011), texture: 'disc', blend: 'additive', intensity: 2.6, order: 2 },
  },
  {
    id: 'f_core_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.35, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.025), texture: 'disc', blend: 'additive', intensity: 1.2, material: 'flow' },
  },
  stream('f_stream_hot', 'hold', 160, 0, [0.18, 0.24], 'additive', 1.2, 1),
  // The stream thins out over the dissipation rather than stopping dead.
  { ...stream('f_stream_off', 'hold', 110, 0, [0.36, 0.5], 'alpha', 1.2), phase: 'dissipation' },
  {
    id: 'f_splash', phase: 'hold', anchor: 'target', loop: true, rate: 34, bursts: [{ time: 0, count: 6 }], maxParticles: 30,
    lifetime: [0.4, 0.6], speed: [0.3, 0.9], size: [0.32, 0.46], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.7, 1.4, 0], gravity: -0.6, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.35, material: 'cloud' },
  },
  {
    id: 'f_embers', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [], maxParticles: 40,
    lifetime: [0.7, 1.1], speed: [0.5, 1.4], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [-0.4, 1.2, 0], noise: { strength: 0.2, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // The flame front splashing on the target: hot puffs thrown out across its face, burning out fast.
    id: 'f_flash_back', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 9 }], maxParticles: 10,
    lifetime: [0.22, 0.32], speed: [1.4, 2.6], size: [0.3, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.9, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.6, material: 'flame' },
  },
  {
    id: 'f_flash', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.14, size: 0.42, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flame', order: 1 },
  },

  // ---- lightning: charge, channel, bolts, flash, crackle ----
  {
    id: 'l_charge', phase: 'anticipation', anchor: 'source', ...one(), lifetime: T_REL, size: 0.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'cloud' },
  },
  {
    id: 'l_jumps', phase: 'anticipation', anchor: 'source', loop: true, rate: 60, bursts: [], maxParticles: 20,
    lifetime: [0.06, 0.12], speed: [1.5, 3], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.8, order: 1 },
  },
  {
    // Deep indigo sheath under the white channel, so the ray keeps its line on a light ground.
    id: 'l_sheath', phase: 'hold', ...along, ...blink, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.04), texture: 'disc', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    // Ionised air shimmering around the channel, so it wobbles and never reads as a tube.
    id: 'l_air', phase: 'hold', ...along, ...one(), lifetime: T_OFF - T_HOLD, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.14), texture: 'disc', blend: 'alpha', intensity: 1, material: 'air' },
  },
  {
    id: 'l_air_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.4, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.14), texture: 'disc', blend: 'alpha', intensity: 1, material: 'air' },
  },
  {
    // The channel dims over the dissipation instead of cutting out.
    id: 'l_sheath_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.4, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.034), texture: 'disc', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    id: 'l_thread_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.36, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.01), texture: 'disc', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    id: 'l_sheath_strike', phase: 'impact', ...along, ...one(), lifetime: 0.16, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.03), texture: 'disc', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    id: 'l_channel', phase: 'hold', ...along, ...blink, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.022), texture: 'disc', blend: 'additive', intensity: 1.2, material: 'shimmer' },
  },
  {
    id: 'l_thread', phase: 'hold', ...along, ...blink, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.011), texture: 'disc', blend: 'additive', intensity: 2.6, order: 2 },
  },
  bolts('l_bolts_wide', 'hold', 30, 0, 0.16, 'alpha', 1.3),
  bolts('l_bolts', 'hold', 64, 0, 0.04, 'alpha', 1.9),
  bolts('l_strike', 'release', 0, 3, 0.05, 'alpha', 2.4),
  { ...bolts('l_strike', 'impact', 0, 6, 0.06, 'alpha', 2.6), id: 'l_strike_main' },
  { ...bolts('l_bolts_wide', 'impact', 0, 5, 0.22, 'additive', 1.2), id: 'l_strike_glow' },
  {
    ...bolts('l_strike', 'dissipation', 10, 0, 0.03, 'alpha', 2), id: 'l_bolts_off',
  },
  {
    id: 'l_flash_back', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.14, size: 0.3,
    shape: { type: 'point' }, space: 'world', velocity: [0.3, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 5, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Stretched along the ray: the strike's channel flaring white for two frames.
    id: 'l_flash', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.12, size: 0.16,
    shape: { type: 'point' }, space: 'world', velocity: [0.3, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'stretched', stretch: 5, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 1 },
  },
  {
    id: 'l_hit_glow', phase: 'hold', anchor: 'target', ...blink, size: [0.24, 0.36], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud' },
  },
  {
    id: 'l_hit_hot', phase: 'hold', anchor: 'target', ...blink, size: [0.08, 0.14], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 1 },
  },
  {
    id: 'l_crackle', phase: 'hold', anchor: 'target', loop: true, rate: 90, bursts: [{ time: 0, count: 20 }], maxParticles: 50,
    lifetime: [0.12, 0.35], speed: [1, 3.5], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [-1.2, 0.8, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
  },
  {
    id: 'l_drips', phase: 'dissipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 10 }, { time: 0.15, count: 6 }], maxParticles: 18,
    lifetime: [0.4, 0.7], speed: [0.3, 1.2], size: [0.018, 0.026], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [-0.6, 0.3, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
];

export default defineEffect({
  id: 'beam/ray',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_REL },
    { name: 'release', start: T_REL, end: T_IMP },
    { name: 'impact', start: T_IMP, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_OFF },
    { name: 'dissipation', start: T_OFF, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flame puffs: lightly warped; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
    // A band whose edges wobble.
    shimmer: { nodes: [{ node: 'distortion', strength: 0.04, scale: 3, scroll: [0, 2.5] }] },
    air: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 5, scroll: [0, 2], source: 'noise' }] },
    // Outer falloff broken by scrolling noise, so the sheath never reads as a flat tube.
    breakup: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 3, scroll: [0, 3] },
      { node: 'noise', scale: 1.4, scroll: [0, 4], octaves: 2, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: g([[0, '#2a44a8', 0.7], [0.5, '#3a5ad8', 0.9], [1, '#8aa8f4', 1]]) },
    ] },
    // A hot core that flows along the ray: streaky noise scrolling down the tube, eroded into tongues.
    flow: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 2, scroll: [0, 3] },
      { node: 'noise', scale: 1, scroll: [0, 4], octaves: 2, seed: 11 },
      { node: 'dissolve', from: 0.3, to: 0.3, edge: 0.25, edgeColor: '#000000' },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id as keyof typeof ELEMENTS.fire]! })),
  lights: [
    { id: 'land', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 1.2]], range: 1.2 },
    { id: 'hold', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 1.1], [0.25, 0.8], [0.5, 1.2], [0.75, 0.9], [1, 1.1]], range: 1.1 },
    { id: 'fade', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 0.9], [1, 0]], range: 1 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 26, seconds: 0.1 }] },
});
