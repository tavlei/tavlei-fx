// zone/trap, toon (fire, ice, dark, holy, nature, poison, water): a set trap on the ground, like an open bear trap.
// Intro: the trap's ring snaps open past full size and its teeth spring out; loop: a ring of eight inward-pointing teeth
// (each outlined in the dark band) around a see-through middle: a faint tint and a thin six-ray trigger glyph over the
// ground. Twice per cycle the trap twitches: the teeth snap inward and back, a ring tightens from the edge into the
// glyph and the glyph flashes, while small stars pop on it, so the hold never stands still. Outro: the jaws snap shut:
// the teeth close into the centre and the ring and tint fade out in steps. Defensive tier: muted. No opaque fills, so
// the ground shows through on both backgrounds. Elevated rig view. Numbers are art, tuned by eye on the renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const PERIOD = 1.6;
const LOOP_END = INTRO + PERIOD;
const OUT = 0.4;
const END = LOOP_END + OUT;
/** Trap radius (m). */
const R = 1.45;
const TEETH = 8;
/** Tooth: a flat triangle on the rim pointing at the centre (a 4-segment crescent: base on the arc, tip inward). */
const TOOTH_ARC = 24;
const TOOTH_LEN = 0.42;
/** One particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
/** Two events per cycle, at its start and half-way. */
const twice = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }, { time: PERIOD / 2, count: 1 }], maxParticles: 2, speed: 0 };
const still: [number, number][] = [[0, 1], [1, 1]];
/** Teeth snap inward twice per cycle (fast in, slower back), ends equal. */
const SNAP: [number, number][] = [[0, 1], [0.04, 0.88], [0.12, 1.02], [0.2, 1], [0.5, 1], [0.54, 0.88], [0.62, 1.02], [0.7, 1], [1, 1]];
/** Outro: a layer fades in steps over this alpha ladder. */
const fadeOut = (color: string, a: number): Gradient => bandsAt([[0, color, a], [0.35, color, a * 0.55], [0.65, color, a * 0.25]]);

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    tint: bandsAt([[0, p[2], 0.035]]),
    glyph: bandsAt([[0, p[2], 0.55]]),
    glyph_flash: bandsAt([[0, p[3], 1], [0.4, p[3], 0.6], [0.7, p[2], 0.3]]),
    rim_ink: bandsAt([[0, p[0], 0.75]]),
    rim: bandsAt([[0, p[2], 1]]),
    squeeze: bandsAt([[0, p[3], 1], [0.5, p[2], 0.8], [0.8, p[2], 0.5]]),
    stars: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    snap_open: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    out_tint: fadeOut(p[2], 0.035),
    out_rim: fadeOut(p[2], 1),
  };
  for (let i = 0; i < TEETH; i++) {
    g[`tooth_ink_${i}`] = bandsAt([[0, p[0], 0.9]]);
    g[`tooth_${i}`] = bandsAt([[0, p[2], 1]]);
    g[`shut_${i}`] = bandsAt([[0, p[3], 1], [0.5, p[2], 1]]);
  }
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const mesh = (m: NonNullable<Emitter['render']['mesh']>, yaw = 0) => ({
  size: 1, textureSheet: FLAT, ...(yaw ? { rotation3d: [0, yaw, 0] as [number, number, number] } : {}),
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
const ring = (inner: number, outer: number) => mesh({ procedural: 'ring', inner, outer, segments: 72 });
const toothMesh = (grow: number, i: number) =>
  mesh({ procedural: 'crescent', radius: R - 0.02 + grow, width: TOOTH_LEN + 2 * grow, arc: TOOTH_ARC + 60 * grow, segments: 4 }, (360 / TEETH) * i);
const flat = (texture: 'flash') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });

// Draw order (one order, emitter order): tint, glyph, rim, teeth (ink under each), the tightening ring, glyph flash,
// stars on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'tint', phase: 'loop', ...at, ...cycle, sizeOverLifetime: still, ...ring(0, R) },
  { id: 'glyph', phase: 'loop', ...at, ...cycle, size: 1.5, rotation: 30, sizeOverLifetime: SNAP, render: flat('flash') },
  { id: 'rim_ink', phase: 'loop', ...at, ...cycle, sizeOverLifetime: still, ...ring(R - 0.12, R + 0.05) },
  { id: 'rim', phase: 'loop', ...at, ...cycle, sizeOverLifetime: still, ...ring(R - 0.08, R) },
  ...Array.from({ length: TEETH }, (_, i) => [
    { id: `tooth_ink_${i}`, phase: 'loop' as const, ...at, ...cycle, sizeOverLifetime: SNAP, ...toothMesh(0.035, i) },
    { id: `tooth_${i}`, phase: 'loop' as const, ...at, ...cycle, sizeOverLifetime: SNAP, ...toothMesh(0, i) },
  ]).flat(),
  {
    // A ring tightening from the rim into the glyph twice per cycle: the trap is live.
    id: 'squeeze', phase: 'loop', ...at, ...twice, lifetime: 0.45, sizeOverLifetime: [[0, 0.95], [0.7, 0.35], [1, 0.22]],
    ...ring(R - 0.07, R),
  },
  {
    // The glyph flashes as the teeth snap.
    id: 'glyph_flash', phase: 'loop', ...at, ...twice, lifetime: 0.3, size: 1.5, rotation: 30,
    sizeOverLifetime: [[0, 0.8], [0.2, 1.12], [1, 1]], render: flat('flash'),
  },
  {
    id: 'stars', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 5, bursts: [], maxParticles: 4,
    lifetime: [0.26, 0.32], speed: 0, size: [0.2, 0.26], rotation: [-20, 20], shape: { type: 'circle', radius: 0.5 },
    sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the rim snaps open past full size.
    id: 'snap_open', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.15], [0.55, 1.1], [0.8, 0.97], [1, 1]], ...ring(R - 0.08, R),
  },
  // Outro: the jaws snap shut (every tooth closes into the centre), the rim and tint fade out in steps.
  { id: 'out_tint', phase: 'outro', ...at, ...once(), lifetime: OUT, sizeOverLifetime: still, ...ring(0, R) },
  { id: 'out_rim', phase: 'outro', ...at, ...once(), lifetime: OUT, sizeOverLifetime: [[0, 1], [1, 0.97]], ...ring(R - 0.08, R) },
  ...Array.from({ length: TEETH }, (_, i) => ({
    id: `shut_${i}`, phase: 'outro' as const, ...at, ...once(), lifetime: 0.26,
    sizeOverLifetime: [[0, 1], [0.45, 0.4], [0.7, 0.3], [1, 0]] as [number, number][], ...toothMesh(0, i),
  })),
];

export default defineEffect({
  id: 'zone/trap',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
