// shield/recharge, toon (lightning, tech): a unit's spent barrier charges back up. Anticipation: an outlined footprint
// ring pops in on the ground, then the dome fills from the bottom up in seven stacked slices (cone bands that follow
// the dome's curve), each popping in with a crackle star and two sharp ticks at both silhouette edges; the slices
// alternate a mid and a dark-mid flat band, so the fill reads as scanlines. Impact (the soft pulse): a star closes the
// cap, every slice firms up to near-solid and swells a little, a soft additive fresnel glow lights the rim for a few
// frames and a ring kicks out along the ground. Hold and dissipation: the shell settles at a lower alpha, then steps
// out slice by slice from the cap down while small motes drift up; the footprint goes last. Defensive tier: medium
// size, ramps muted toward grey, white only on the pulse frames. Side rig view, centred on the ground.
// Light-background read: the dark-mid scanlines and the outlined footprint carry the shape; the fill is alpha.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Low-saturation tier: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Defensive tier: mid and light stops muted, the dark stops kept so outlines stay ink. */
const tier = (p: Palette): Palette => [p[0], mute(p[1], 0.15), mute(p[2], 0.3), mute(p[3], 0.3), p[4]] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]`: flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Dome radius (m); the unit stands at the centre. */
const R = 1.45;
/** Slices: latitudes at equal angles, so they get thinner toward the cap like a globe. */
const N = 7;
const lat = (k: number) => (k / N) * (Math.PI / 2);
const H = (k: number) => R * Math.sin(lat(k));
const RAD = (k: number) => R * Math.cos(lat(k));
/** Fill timing: slice k arrives at T0 + k * DT; the pulse is at PULSE. */
const T0 = 0.05;
const DT = 0.062;
const tk = (k: number) => T0 + k * DT;
const PULSE = 0.5;
/** Slice k is gone at END(k): the cap steps out first, the foot last. */
const END = (k: number) => 1.32 - k * 0.055;
const CL = 0.05; // carrier life

const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const cone = (k: number, h: number) => {
  const top = Math.min(H(k) + h, R * 0.999);
  return {
    procedural: 'cone' as const,
    radiusBottom: RAD(k),
    radiusTop: Math.sqrt(Math.max(0, R * R - top * top)),
    height: top - H(k),
    segments: 48,
  };
};
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Absolute time `t` as a fraction of a particle's life that starts at `born` and lasts `life`. */
const f = (t: number, born: number, life: number) => Math.min(0.999, Math.max(0.001, (t - born) / life));

const look = (p: Palette) => {
  const g: Record<string, Gradient> = {};
  for (let k = 0; k < N; k++) {
    const born = tk(k);
    const life = END(k) - born;
    // Two alternating flat bands (scanlines): mid and dark-mid; both deepen on the pulse under the glow.
    const body = k % 2 ? p[1] : p[2];
    const ba = k % 2 ? 0.6 : 0.55;
    const lit = k % 2 ? p[1] : p[2];
    g[`slice_${k}`] = bandsAt([
      [0, body, ba],
      [f(PULSE, born, life), lit, k % 2 ? 0.8 : 0.9],
      [f(PULSE + 0.08, born, life), body, 0.5],
      [f(END(k) - 0.16, born, life), p[2], 0.14],
    ]);
    g[`carrier_${k}`] = bandsAt([[0, p[2], 0]]);
    g[`spark_carrier_${k}_l`] = bandsAt([[0, p[2], 0]]);
    g[`spark_carrier_${k}_r`] = bandsAt([[0, p[2], 0]]);
  }
  return {
    ...g,
    foot_ink: bandsAt([[0, p[0], 0.9], [0.55, p[0], 0.7], [0.8, p[0], 0.4], [0.92, p[0], 0.15]]),
    foot: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[2], 0.55], [0.92, p[2], 0.2]]),
    crackle: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]]),
    crackle_arc: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    cap_carrier: bandsAt([[0, p[2], 0]]),
    cap_back: bandsAt([[0, p[1], 0.95], [0.6, p[1], 0.6]]),
    cap: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    kick: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.5, p[1], 0.85], [0.8, p[1], 0.45]]),
    rim: [{ t: 0, color: p[4], a: 1 }, { t: 1, color: p[3], a: 0 }],
    mote_carrier: bandsAt([[0, p[2], 0]]),
    motes: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.7]]),
  } as Record<string, Gradient>;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(tier(p))]));
const BASE = ELEMENTS.lightning!;

const MOTE_H = R * 0.55;

// Draw order (one order, emitter order): footprint and kick on the ground, the fill slices bottom up with their
// the rim outline then the rim, crackles, the cap star and motes on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Footprint: an outlined ground ring at the dome's radius pops in first and stays until the rim fades.
    id: 'foot_ink', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 1.3, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.55], [0.05, 1.1], [0.1, 1], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.1, outer: R + 0.05, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'foot', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 1.3, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.55], [0.05, 1.1], [0.1, 1], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.07, outer: R, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Pulse kick: a ground ring snaps out past the footprint and fades over a few frames.
  {
    id: 'kick', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.32, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 1], [0.35, 1.3], [1, 1.45]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.07, outer: R, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Fill: slice k is a cone band from latitude k to k + 1, carried up to its height by an unseen carrier (slice 0
  // sits on the ground and needs none).
  ...Array.from({ length: N }, (_, k): Omit<Emitter, 'colorOverLifetime'>[] => {
    const born = tk(k);
    const life = END(k) - born;
    const pop = (s: number) => [[0, s], [f(born + 0.03, born, life), 1.03], [f(born + 0.07, born, life), 1], [f(PULSE, born, life), 1], [f(PULSE + 0.04, born, life), 1.05], [f(PULSE + 0.12, born, life), 1], [1, 1]] as [number, number][];
    const slice = (id: string, h: number, s: number): Omit<Emitter, 'colorOverLifetime'> => ({
      id, ...(k === 0 ? { phase: 'anticipation' as const, bursts: [{ time: born, count: 1 }] } : { sub: true, bursts: [{ time: 0, count: 1 }] }),
      anchor: 'target', ...once, maxParticles: 1, lifetime: life, size: 1, shape: { type: 'point' }, space: 'world',
      textureSheet: FLAT, sizeOverLifetime: pop(s),
      render: { mode: 'mesh', mesh: cone(k, h), texture: 'disc', blend: 'alpha', intensity: 1 },
    });
    const sparkCarrier = (side: 'l' | 'r'): Omit<Emitter, 'colorOverLifetime'> => ({
      id: `spark_carrier_${k}_${side}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
      lifetime: CL, size: 0.01, bursts: [{ time: born - CL + 0.01, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: carry([(side === 'l' ? -1 : 1) * RAD(k) * 1.01, H(k) + 0.02, 0.05], CL),
      subEmitters: [{ trigger: 'death', emitter: 'crackle' }, { trigger: 'death', emitter: 'crackle_arc' }],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    });
    const carrier: Omit<Emitter, 'colorOverLifetime'>[] = k === 0 ? [] : [{
      id: `carrier_${k}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
      lifetime: CL, size: 0.01, bursts: [{ time: born - CL, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: carry([0, H(k), 0], CL),
      subEmitters: [{ trigger: 'death', emitter: `slice_${k}` }],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }];
    return [...carrier, slice(`slice_${k}`, H(k + 1) - H(k), 0.94), sparkCarrier('l'), sparkCarrier('r')];
  }).flat(),
  {
    // Pulse glow: a soft additive fresnel rim over the shell for the pulse only (the one soft layer).
    id: 'rim', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.2, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 1], [0.2, 1.02], [1, 1.01]],
    render: { mode: 'mesh', mesh: { procedural: 'dome', radius: R, segments: 48 }, texture: 'disc', blend: 'additive', intensity: 0.7, material: 'rim' },
  },
  {
    // Crackle at the fill front: a small star at each silhouette edge as a slice arrives.
    id: 'crackle', sub: true, anchor: 'target', ...once, maxParticles: 16, lifetime: [0.1, 0.13], size: [0.26, 0.34],
    rotation: [0, 360], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Crackle arcs: two short sharp ticks thrown off the edge.
    id: 'crackle_arc', sub: true, anchor: 'target', ...once, maxParticles: 32, lifetime: [0.08, 0.12], size: [0.05, 0.07],
    speed: [1.6, 2.4], bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Cap: the last slice closes with a star over a darker backing star at the top of the dome.
    id: 'cap_carrier', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
    bursts: [{ time: PULSE - CL - 0.02, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: carry([0, R + 0.02, 0], CL),
    subEmitters: [{ trigger: 'death', emitter: 'cap_back' }, { trigger: 'death', emitter: 'cap' }],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'cap_back', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.16, size: 0.78, rotation: 15,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'cap', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.16, size: 0.62, rotation: 15,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Motes: small stars drift up off the shell after the pulse and wink out; the last thing left.
    id: 'mote_carrier', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: carry([0, MOTE_H, 0], CL),
    subEmitters: [{ trigger: 'death', emitter: 'motes' }],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'motes', sub: true, anchor: 'target', ...once, maxParticles: 14, lifetime: [0.55, 0.85], size: [0.09, 0.14],
    speed: [0.2, 0.5], rotation: [0, 360], bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: R * 0.75 },
    space: 'world', velocity: [0, 0.6, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.35, 1], [0.7, 1], [0.71, 0.6], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'shield/recharge',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: PULSE },
    { name: 'impact', start: PULSE, end: 0.64 },
    { name: 'hold', start: 0.64, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  materials: {
    rim: { nodes: [{ node: 'fresnel', power: 2.5, bias: 0 }] },
  },
});
