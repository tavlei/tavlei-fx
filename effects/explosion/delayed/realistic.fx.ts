// explosion/delayed, realistic (damage; fire and lightning): a timed charge sits on the ground, its light blinking
// faster and faster, then it blows. Telegraph: a dark lumpy charge on the ground; a hot glow pulses on it at shrinking
// intervals, each pulse spitting a few more sparks (fire) or licking a few more small arcs (lightning), the ground
// light pulsing with it, until the pulses merge into one rising glow and the casing heats. Impact: a few white-hot
// noise-torn shards for two frames (the blast light flares the ground), then a ragged ground fireball (a dozen
// warped, noise-eroded bits ramped on alpha: white-yellow where dense, orange body, soot rims) heaving up and to one
// side, hot knots on top dying first; dark angular chips and burning pieces flung up at about 45 degrees, raining down
// under gravity, bouncing and settling; spark jets in uneven directions; the pressure kicks a low dust skirt along the
// ground (no ring). Hold to dissipation: a lopsided column of lit grey-brown smoke boils up out of the fireball, shears
// downwind, thins and grows as it fades over about four seconds; embers drift in it; a scorch stays under it all.
// Lightning swaps the fireball for a blue-white plasma burst with the generated discharge clip and jagged channels
// crackling out on uneven beats, blue-white sparks and static motes, and a cooler slate smoke. Numbers are art, tuned
// by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type El = 'fire' | 'lightning';
type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));

const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const FIREBALL = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CRACK = { file: 'textures/procedural/ground_crack_b.png' } as const;
const CLIP = { file: 'textures/flipbooks/k6lite/lightning_impact_s62.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_SHEET = { cols: 1, rows: 2, mode: 'fps' as const, fps: 0.001, startFrame: [0, 1.99] as [number, number] };
const CHIP_SHEET = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: [0, 15.99] as [number, number] };

/** Fire bits, alpha -> blackbody: thin rim soot, dark red, orange body, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([[0, '#100a08', 1], [0.08, '#2a140e', 1], [0.16, '#6e2410', 1], [0.26, '#c64c16', 1], [0.38, '#ff8a26', 1], [0.52, '#ffc256', 1], [0.68, '#ffeaa8', 1], [0.85, '#ffffff', 1]]);
/** Plasma bits, alpha -> cold discharge: indigo soot rim, slate-blue body, blue-white, white in the dense middle. */
const PLASMA_RAMP: Gradient = g([[0, '#0c0e1c', 1], [0.08, '#161a34', 1], [0.18, '#2a3270', 1], [0.3, '#4a58b8', 1], [0.44, '#8296e8', 1], [0.6, '#c4d2ff', 1], [0.78, '#f2f6ff', 1], [0.9, '#ffffff', 1]]);
/** Fireball clip brightness -> desaturated blackbody: soot shell, red-brown, dull orange, pale yellow, white-hot core. */
const BLACKBODY: Gradient = g([[0, '#1e1814', 1], [0.06, '#36231a', 1], [0.11, '#6e3218', 1], [0.17, '#b8521c', 1], [0.25, '#ea8630', 1], [0.36, '#ffbc5c', 1], [0.5, '#ffe4ae', 1], [0.66, '#fff8ec', 1]]);
/** Fireball clip brightness -> cold discharge: indigo soot shell, slate-blue body, blue-white, white core. */
const COLD: Gradient = g([[0, '#14162a', 1], [0.06, '#22284a', 1], [0.14, '#36407c', 1], [0.26, '#5a6ab8', 1], [0.4, '#9aaee8', 1], [0.55, '#dce6ff', 1], [0.72, '#ffffff', 1]]);
/** Plume clip brightness -> soot greys: shaded underside dark, lit tops a light warm grey. */
const SOOT: Gradient = g([[0, '#262220', 1], [0.45, '#48413d', 1], [1, '#8a817a', 1]]);
const SOOT_DARK: Gradient = g([[0, '#1a1716', 1], [0.45, '#322d2a', 1], [1, '#5e5752', 1]]);
/** Dust bits, noise -> fine grey-brown dust. */
const DUST_RAMP: Gradient = g([[0, '#1c1712', 1], [0.35, '#3a3128', 1], [0.6, '#584c40', 1], [0.85, '#7a6c5c', 1], [1, '#8a7c6a', 1]]);

// ---- timeline ----
/** The blast (s): the telegraph runs from 0 to here. */
const BLAST = 0.95;
const DURATION = 5.0;
/** Unseen carriers lift the charge and the blast off the ground (FXIR has no emitter offset). */
const HOP = 0.05;
const CHARGE_H = 0.12;
const BLAST_H = 0.28;
/** Seconds from the charge carrier's death (about HOP) to the blast. */
const LEFT = BLAST - HOP;
/** Pulses: times from the carrier's death, at shrinking intervals; each a little bigger and hotter than the last. */
const PULSES = [0.11, 0.39, 0.55, 0.67, 0.75, 0.81, 0.85];
const pulseScale = (k: number) => 0.75 + 0.07 * k;

const look = (el: El): Record<string, Gradient> => {
  const p = RAMPS[el];
  const fire = el === 'fire';
  const W = '#ffffff';
  const pulse = fire
    ? g([[0, p[4], 1], [0.2, p[3], 0.95], [0.55, p[2], 0.6], [1, p[1], 0]])
    : g([[0, p[4], 1], [0.2, p[3], 0.95], [0.55, p[2], 0.6], [1, p[1], 0]]);
  return {
    hop: g([[0, W, 0], [1, W, 0]]),
    // Charge: dark casing that dulls red-hot (fire) or slate-blue (lightning) in its last moment.
    casing: g([[0, '#5a524c', 0], [0.04, '#5a524c', 1], [0.85, '#544c46', 1], [0.97, fire ? '#6a2a14' : '#2c3260', 1], [1, fire ? '#a3401a' : '#46529a', 1]]),
    // The pulse's hot dot on the casing: alpha-blended, so it still reads on a light ground.
    dot: g([[0, W, 1], [0.3, p[4], 1], [0.7, p[3], 0.8], [1, p[2], 0]]),
    glow: pulse,
    // The pulses merging into one rising glow just before the blast.
    swell: g([[0, p[2], 0], [0.5, p[3], 0.5], [0.85, p[4], 0.9], [1, W, 1]]),
    spits: fire
      ? g([[0, W, 1], [0.2, p[4], 1], [0.6, p[3], 1], [1, p[2], 0]])
      : g([[0, W, 1], [0.3, p[3], 1], [0.7, p[2], 0.9], [1, p[1], 0]]),
    licks: only(!fire, g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0.6]])),
    // ---- blast ----
    scorch: g([[0, '#161110', 0], [0.02, '#161110', 0.85], [0.8, '#161110', 0.75], [1, '#161110', 0]]),
    char: fire
      ? g([[0, '#1e1410', 0], [0.02, '#1e1410', 0.9], [0.8, '#1e1410', 0.8], [1, '#1e1410', 0]])
      : g([[0, '#141626', 0], [0.02, '#141626', 0.9], [0.8, '#141626', 0.8], [1, '#141626', 0]]),
    smoulder: fire
      ? g([[0, p[3], 0], [0.03, p[2], 0.85], [0.3, p[1], 0.5], [1, p[0], 0]])
      : g([[0, p[3], 0], [0.03, p[2], 0.7], [0.15, p[1], 0.3], [0.2, p[2], 0.6], [0.4, p[1], 0.2], [1, p[0], 0]]),
    skirt: g([[0, W, 0], [0.08, W, 0.8], [0.5, W, 0.55], [1, W, 0]]),
    // Smoke plumes: the material ramp carries the value; alpha sets the density and thins it out slowly.
    smoke: g([[0, W, 0], [0.08, W, 0.95], [0.45, W, 0.85], [0.8, W, 0.45], [1, W, 0]]),
    soot: g([[0, W, 0], [0.08, W, 0.9], [0.45, W, 0.75], [1, W, 0]]),
    // Fire: alpha is the temperature (dense and hot at birth, cooling to soot).
    fireball: only(fire, g([[0, W, 0], [0.03, W, 1], [0.5, W, 0.92], [0.8, W, 0.5], [1, W, 0]])),
    lobes: only(fire, g([[0, W, 0], [0.06, W, 0.95], [0.45, W, 0.7], [0.8, W, 0.35], [1, W, 0]])),
    core: only(fire, g([[0, W, 1], [0.4, W, 1], [0.75, W, 0.85], [1, W, 0]])),
    // Lightning: the same structure in the plasma ramp, faster to cool.
    plasma: only(!fire, g([[0, W, 0], [0.03, W, 1], [0.55, W, 0.9], [0.85, W, 0.5], [1, W, 0]])),
    plasma_core: only(!fire, g([[0, W, 1], [0.35, W, 0.95], [0.7, W, 0.7], [1, W, 0]])),
    discharge: only(!fire, g([[0, W, 1], [0.7, W, 1], [1, W, 0]])),
    bolts: only(!fire, g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0.6]])),
    burst: fire
      ? g([[0, '#fff2c8', 1], [0.3, p[3], 0.85], [0.7, p[2], 0.4], [1, p[1], 0]])
      : g([[0, W, 1], [0.3, p[3], 0.85], [0.7, p[2], 0.4], [1, p[1], 0]]),
    flash: g([[0, W, 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    sparks: fire
      ? g([[0, W, 1], [0.12, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 0.9], [1, p[1], 0]])
      : g([[0, W, 1], [0.15, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.8], [1, p[1], 0]]),
    chips: fire
      ? g([[0, '#e8a060', 0], [0.05, '#7a4a30', 1], [0.25, '#3e302a', 1], [0.85, '#2e2826', 1], [1, '#2e2826', 0]])
      : g([[0, '#b8c4f0', 0], [0.05, '#4a4e66', 1], [0.25, '#34363e', 1], [0.85, '#2a2c32', 1], [1, '#2a2c32', 0]]),
    smokers: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1], [1, '#5a2a18', 0]])
      : g([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1], [1, p[1], 0]]),
    embers: fire
      ? g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, p[3], 0], [0.1, p[4], 1], [0.22, p[2], 0.3], [0.34, p[3], 1], [0.5, p[2], 0.4], [0.64, p[3], 0.9], [0.8, p[1], 0.5], [1, p[1], 0]]),
    haze: g([[0, W, 0], [0.15, W, 1], [1, W, 0]]),
  };
};

const once = { loop: false, rate: 0, speed: 0 } as const;

// ---- telegraph: the charge ----
const charge = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'>): Emitter => ({
  sub: true, anchor: 'target', ...once, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});
const PULSE_IDS = PULSES.map((_, k) => `glow_${k}`);
const chargeLayers: Emitter[] = [
  // Casing: a dark angular lump (one fixed chip) sitting on the ground; it heats in its last moment.
  charge({ id: 'casing', lifetime: LEFT, size: 0.4, rotation: [20, 20],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [6, 6.5] },
    sizeOverLifetime: [[0, 0.8], [0.04, 1], [0.9, 1], [1, 1.12]],
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: 'soft_edge', order: 1 } }),
  // Each pulse: an additive glow round the charge, a little bigger each time, dying fast.
  ...PULSES.map((t, k) => charge({ id: PULSE_IDS[k]!, lifetime: 0.11, size: 0.55 * pulseScale(k), bursts: [{ time: t, count: 2 }],
    maxParticles: 3, rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5, material: 'burst', order: 2 } })),
  // The pulse's hot dot on the casing: alpha, so the beat reads on a light ground too.
  charge({ id: 'dot', lifetime: 0.1, size: 0.13, maxParticles: 3, bursts: PULSES.map((time) => ({ time, count: 1 })),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 } }),
  // The pulses merge into one rising glow over the last moments.
  charge({ id: 'swell', lifetime: 0.14, size: 0.7, maxParticles: 3, bursts: [{ time: LEFT - 0.14, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, sizeOverLifetime: [[0, 0.4], [0.7, 0.8], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'burst', order: 2 } }),
  // Spits: a few sparks thrown off each pulse, more with each beat, falling and skipping on the ground.
  charge({ id: 'spits', lifetime: [0.2, 0.4], size: [0.018, 0.028], maxParticles: 24, speed: [0.8, 1.8],
    bursts: PULSES.map((time, k) => ({ time, count: 1 + Math.floor(k / 2) })), shape: { type: 'sphere', radius: 0.05 },
    velocity: [0, 1.2, 0], gravity: 7, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.2, order: 2 } }),
  // Lightning: small jagged arcs licking round the charge on each pulse.
  charge({ id: 'licks', lifetime: 0.05, size: [0.1, 0.16], maxParticles: 6, speed: [0.3, 0.5],
    bursts: PULSES.map((time, k) => ({ time, count: 1 + Math.floor(k / 3) })), shape: { type: 'sphere', radius: 0.12 },
    textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.4, texture: BOLT, blend: 'additive', intensity: 2, order: 2 } }),
];

// ---- blast ----
/** A warped, noise-eroded soft quad; many overlap into one mass, their value from the material's ramp. */
const bit = (id: string, o: Partial<Emitter> & Pick<Emitter, 'bursts' | 'lifetime' | 'size' | 'speed'>, material: string, order: number, maxParticles: number): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material, order },
  ...o,
});
/** A procedural smoke plume clip: lit lobes, shaded underside; brightness -> soot ramp, eroded by noise. */
const plume = (id: string, o: Partial<Emitter> & Pick<Emitter, 'bursts' | 'lifetime' | 'size' | 'speed'>, material: string, maxParticles: number): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles, rotation: [-20, 20],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
  ...o,
});
/** Uneven spark jets: stretched hot streaks, falling and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number]): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
  bursts: [{ time: 0, count: Math.ceil(count * 0.7) }, { time: 0.05, count: Math.floor(count * 0.3) }],
  lifetime: [0.45, 0.85], speed: spread, size: [0.022, 0.036], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
  velocity: v, gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
});
const JETS: [string, number, Vec3, [number, number]][] = [
  ['sparks', 20, [1.2, 2.8, 0.4], [1.2, 2.6]],
  ['sparks_b', 15, [-1.5, 2.2, -0.3], [1.0, 2.5]],
  ['sparks_c', 10, [0.4, 3.6, 0.8], [0.8, 2.4]],
  ['sparks_d', 8, [-0.5, 1.2, 1.4], [0.8, 2.0]],
];
/** Crackle beats after the blast (s): dense first, thinning out. */
const CRACKLE: [number, number][] = [[0, 7], [0.04, 5], [0.09, 4], [0.15, 3], [0.21, 3], [0.29, 2], [0.36, 2], [0.47, 1], [0.6, 1], [0.78, 1]];

const blastLayers: Emitter[] = [
  // Smoke: the procedural plume clip (soft billowing lobes lit from above, shaded underside), its brightness mapped to
  // soot greys, eroded by noise as it thins. A lopsided column climbing out of the fireball and shearing downwind (+x),
  // born over 0.6 s, kept upright (small turns) so the lit side stays on top; it grows and thins over about 3.5 s.
  plume('smoke', {
    lifetime: [3.0, 3.4], speed: [0.08, 0.3], size: [1.7, 2.1], velocity: [0.2, 0.42, 0.05],
    bursts: [{ time: 0.08, count: 3 }, { time: 0.22, count: 2 }, { time: 0.38, count: 2 }, { time: 0.55, count: 2 }],
    shape: { type: 'sphere', radius: 0.35 }, sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.45]],
  }, 'plume', 12),
  // Soot: a darker, lower lobe of the same clip dragged out to the other side, so the mass is not symmetric.
  plume('soot', {
    lifetime: [2.4, 2.8], speed: [0.05, 0.2], size: [1.4, 1.7], velocity: [-0.18, 0.25, -0.05],
    bursts: [{ time: 0.14, count: 2 }, { time: 0.3, count: 1 }],
    shape: { type: 'sphere', radius: 0.3 }, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.4]],
  }, 'plume_dark', 4),
  // Fire body: the procedural fireball clip (a white-hot core rolling out through a dark smoke shell, cooling to soot),
  // its brightness mapped to a desaturated blackbody; three big lobes and two smaller ones a beat later, so the mass is
  // lumpy and burns for about 1.3 s, rolling into the smoke.
  {
    id: 'fireball', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    bursts: [{ time: 0, count: 3 }, { time: 0.1, count: 2 }], lifetime: [1.2, 1.45], speed: [0.15, 0.45], size: [1.7, 2.1],
    rotation: [-25, 25], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.12, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.65], [0.25, 1], [1, 1.2]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 0.6 },
    render: { mode: 'billboard', texture: FIREBALL, blend: 'alpha', intensity: 1, material: 'burst_fire', order: 0 },
  },
  // Fire tongues flung further out low and to one side: a ragged silhouette, not a ball.
  bit('lobes', {
    lifetime: [0.4, 0.65], speed: [1.6, 2.6], size: [0.5, 0.75], velocity: [0.7, 0.6, 0],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.15 }, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
  }, 'fire', 0, 7),
  // Lightning: the same fireball clip mapped to a cold discharge ramp, shorter.
  {
    id: 'plasma', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: 0, count: 3 }, { time: 0.08, count: 1 }], lifetime: [0.95, 1.15], speed: [0.15, 0.45], size: [1.5, 1.9],
    rotation: [-25, 25], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.1, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.65], [0.25, 1], [1, 1.2]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 0.6 },
    render: { mode: 'billboard', texture: FIREBALL, blend: 'alpha', intensity: 1, material: 'burst_cold', order: 0 },
  },
  // Lightning: the generated discharge (flash, then branching arcs crackling out and dying).
  {
    id: 'discharge', sub: true, anchor: 'target', ...once, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.9, size: 2.2, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.08, 0.95], [0.3, 1.15], [0.65, 0.9], [1, 0.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: CLIP, blend: 'additive', intensity: 0.9, material: 'arc_hot', order: 1 },
  },
  // Lightning: jagged channels snapping out radially on uneven beats.
  {
    id: 'bolts', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: CRACKLE.map(([time, count]) => ({ time, count })), lifetime: [0.03, 0.1], speed: [0.5, 1.2], size: [0.13, 0.2],
    shape: { type: 'sphere', radius: 0.75 }, space: 'world', colorOverLifetime: [], textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.6, texture: BOLT, blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Heat haze: one large subtle quad over the fireball.
    id: 'haze', sub: true, anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.8, size: 2.2, shape: { type: 'point' }, space: 'world', velocity: [0.05, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // Hot knots inside the body, dying first: the brightest thing after the flash.
  bit('core', {
    lifetime: [0.3, 0.5], speed: [0.3, 0.8], size: [0.65, 0.95], velocity: [0, 0.8, 0], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.18 }, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
  }, 'fire', 1, 8),
  bit('plasma_core', {
    lifetime: [0.2, 0.38], speed: [0.3, 0.8], size: [0.6, 0.85], velocity: [0, 0.6, 0], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.18 }, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
  }, 'plasma', 1, 6),
  {
    // The first burst: ragged additive hot light, torn by coarse noise, never a disc.
    id: 'burst', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, rotation: [0, 360],
    lifetime: [0.16, 0.26], speed: [0.5, 1.1], size: [1.2, 1.6], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.35, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.1, material: 'burst', order: 3 },
  },
  {
    // Flash: a few small noise-broken white-hot shards for one or two frames.
    id: 'flash', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.06, 0.1], speed: [0.5, 1.2], size: [0.55, 0.85], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'burst', order: 3 },
  },
  ...JETS.map(([id, n, v, s]) => jet(id, n, v, s)),
  {
    // Chips: dark angular casing pieces flung up at about 45 degrees, falling, bouncing once and settling.
    id: 'chips', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.06, count: 16 }], lifetime: [1.4, 1.9], speed: [1.4, 2.8], size: [0.06, 0.12], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.3, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.65, lifetimeLoss: 0.15 }, colorOverLifetime: [],
    textureSheet: CHIP_SHEET, render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Smokers: a few burning pieces arcing out trailing thin smoke lines.
    id: 'smokers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0.06, count: 3 }],
    lifetime: [1.0, 1.4], speed: [2.0, 3.0], size: [0.05, 0.07], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.2, 2.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 },
    colorOverLifetime: [],
    trail: { lifetime: 0.35, width: [[0, 0.3], [0.5, 1], [1, 1.6]], colorOverTrail: g([[0, '#5e5650', 0], [0.4, '#5e5650', 0.45], [1, '#6a625c', 0.8]]), minVertexDistance: 0.03 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Embers (fire) or static motes (lightning): slow flecks drifting up in the smoke after the blast.
    id: 'embers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0.05, count: 16 }],
    lifetime: [1.4, 2.2], speed: [0.3, 0.9], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
    velocity: [0.25, 0.6, 0], gravity: 0.3, noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
];

/** Ground layers anchored on the target itself (not lifted by a carrier). */
const ground = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'>): Emitter => ({
  phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});
const groundLayers: Emitter[] = [
  // Scorch: a soft dark burn with torn cracks over it; outlives everything.
  ground({ id: 'scorch', lifetime: DURATION - BLAST, size: 2.2, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.03, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 } }),
  ground({ id: 'char', lifetime: DURATION - BLAST, size: 1.7, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.6], [0.03, 1], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'alpha', intensity: 1, order: -2 } }),
  // The cracks smoulder (fire) or flicker (lightning) for a moment.
  ground({ id: 'smoulder', lifetime: 1.8, size: 1.3, bursts: [{ time: 0.02, count: 1 }], sizeOverLifetime: [[0, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'additive', intensity: 1.2, order: -2 } }),
  // Dust skirt: the pressure kicks low dust out along the ground both ways (stretched along its roll), slowing.
  ...[1, -1].map((side): Emitter => ({
    id: side > 0 ? 'skirt' : 'skirt_b', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0.1, count: 7 }, { time: 0.16, count: 5 }], lifetime: [1.4, 2.2], speed: [0.2, 0.7], size: [0.3, 0.45],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [side * 0.75, 0.15, side * 0.2],
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.2]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  })),
];

const CHARGE_IDS = chargeLayers.map((e) => e.id);
const BLAST_IDS = blastLayers.map((e) => e.id);
const subs = (ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hop = (id: string, phase: 'telegraph' | 'impact', h: number, fire: string[]): Emitter => ({
  id, phase, anchor: 'target', ...once, maxParticles: 1, lifetime: HOP, size: 0.01, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: carry([0, h, 0], HOP), colorOverLifetime: [], subEmitters: subs(fire),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});

// Draw order: scorch and cracks (-2), dust skirt and smoke (-1), fire/plasma bodies (0), hot knots,
// flash, discharge, sparks and debris (1), the charge and its pulses (2).
const emitters: Emitter[] = [
  hop('hop', 'telegraph', CHARGE_H, CHARGE_IDS),
  hop('hop_blast', 'impact', BLAST_H, BLAST_IDS),
  ...groundLayers,
  ...blastLayers,
  ...chargeLayers,
];

const base = (id: string) => (id.startsWith('glow_') ? 'glow' : id === 'hop_blast' ? 'hop' : id.replace(/_[bcd]$/, '').replace(/^sparks.*/, 'sparks').replace(/^skirt.*/, 'skirt'));
const grads = (el: El) => {
  const l = look(el);
  return Object.fromEntries(emitters.map((e) => [e.id, l[base(e.id)]!]));
};
const GRADS = { fire: grads('fire'), lightning: grads('lightning') };

/** Charge light: a beat per pulse (as a share of the telegraph), the beats merging into a rise. */
const chargeLight: [number, number][] = [[0, 0]];
for (const t of PULSES) {
  const at = (HOP + t) / BLAST;
  const last = chargeLight[chargeLight.length - 1]![0];
  if (at - 0.005 > last) chargeLight.push([at - 0.005, 0.15]);
  chargeLight.push([at + 0.01, 1.6]);
  if (at + 0.03 < 0.97) chargeLight.push([at + 0.03, 0.25]);
}
chargeLight.push([1, 3]);

export default defineEffect({
  id: 'explosion/delayed',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 3,
  phases: [
    { name: 'telegraph', start: 0, end: BLAST },
    { name: 'impact', start: BLAST, end: BLAST + 0.4 },
    { name: 'hold', start: BLAST + 0.4, end: BLAST + 1.2 },
    { name: 'linger', start: BLAST + 1.2, end: BLAST + 2.8 },
    { name: 'dissipation', start: BLAST + 2.8, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: GRADS.fire }, lightning: { gradients: GRADS.lightning } },
  materials: {
    fire: { nodes: [
      { node: 'distortion', strength: 0.09, scale: 0.6, scroll: [0.05, 0.35] },
      { node: 'noise', scale: 0.35, scroll: [0, 0.25], octaves: 2, seed: 11 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.03, to: 0.28, edge: 0.22, edgeColor: '#5a1e0c' },
      { node: 'soft', distance: 0.3 },
    ] },
    plasma: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.7, scroll: [0.06, 0.4] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.3], octaves: 3, seed: 17 },
      { node: 'ramp', input: 'alpha', gradient: PLASMA_RAMP },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.2, edgeColor: '#2a3270' },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.6, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.3], octaves: 3, seed: 41 },
      { node: 'dissolve', from: 0.2, to: 0.55, edge: 0.25, edgeColor: '#fff0dc' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Fireball clip: its brightness picks the blackbody (fire) or the cold ramp (lightning).
    burst_fire: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    burst_cold: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD }, { node: 'soft', distance: 0.3 }] },
    // Plume clip: lit lobes mapped to soot greys, noise erosion eating it as it thins.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 6, scroll: [0.03, 0.08], octaves: 3, seed: 4 },
      { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'dissolve', from: 0, to: 0.14, edge: 0.3, edgeColor: '#48413d' }, { node: 'soft', distance: 0.5 }] },
    plume_dark: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 6.5, scroll: [-0.02, 0.06], octaves: 3, seed: 21 },
      { node: 'ramp', input: 'luma', gradient: SOOT_DARK }, { node: 'dissolve', from: 0, to: 0.14, edge: 0.3, edgeColor: '#322d2a' }, { node: 'soft', distance: 0.5 }] },
    dust: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 1.0, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0.02, 0.05], octaves: 3, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#3a3128' },
      { node: 'soft', distance: 0.5 },
    ] },
    arc_hot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([
      [0, '#14162a', 1], [0.3, '#3c4878', 1], [0.55, '#8c9cd0', 1], [0.78, '#dce4ff', 1], [1, '#ffffff', 1]]) }] },
    // The charge casing: its outline warped and softened, so it reads as a shaded lump, not a cut-out polygon.
    soft_edge: { nodes: [{ node: 'distortion', strength: 0.05, scale: 1.2, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [
    { id: 'charge', anchor: 'target', phase: 'telegraph', color: 'element', range: 2.2, intensity: chargeLight },
    { id: 'blast', anchor: 'target', phase: 'impact', color: 'element', range: 6, intensity: [[0, 6], [0.3, 3], [1, 0.6]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.22 }] },
});
