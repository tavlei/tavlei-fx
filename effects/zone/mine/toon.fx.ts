// zone/mine, toon (fire, ice, dark, holy, nature, poison, water): an armed mine on the ground. Intro: the mine pops up
// past full size and the trigger ring snaps out to its radius; loop: a small domed charge on a dark foot sits in the
// middle of a see-through trigger area (no fill): six faint spokes, an outlined hazard ring with four dashes inside it;
// a pale fuse spike stands on the dome and spits small sparks. Twice per cycle the charge blinks (a four-point light over the dome), a sonar ping runs out from the
// mine to the edge (one is always running) and the hazard ring kicks outward and fades, so the hold always moves. Outro: the mine sinks away and
// the whole marker fades out in steps. Defensive tier: muted, small. No fills: the area is lines only, so the ground shows through on both backgrounds. Elevated rig view. Numbers are art, tuned by eye on the
// renders; none is a target.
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
const OUT = 0.45;
const END = LOOP_END + OUT;
/** Trigger radius (m). */
const R = 1.3;
/** Hazard dashes inside the ring. */
const DASHES = 4;
/** One particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
/** Two events per cycle, at its start and half-way. */
const twice = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }, { time: PERIOD / 2, count: 1 }], maxParticles: 2, speed: 0 };
const still: [number, number][] = [[0, 1], [1, 1]];
/** The charge swells a little on each blink. */
const THROB: [number, number][] = [[0, 1], [0.04, 1.14], [0.14, 1], [0.5, 1], [0.54, 1.14], [0.64, 1], [1, 1]];
/** Outro: every marker layer fades in steps over this alpha ladder. */
const fadeOut = (color: string, a: number): Gradient => bandsAt([[0, color, a], [0.3, color, a * 0.6], [0.6, color, a * 0.3]]);

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    spokes: bandsAt([[0, p[2], 0.22]]),
    ring_ink: bandsAt([[0, p[1], 1]]),
    ring: bandsAt([[0, p[2], 1]]),
    kick: bandsAt([[0, p[3], 0.9], [0.35, p[2], 0.6], [0.7, p[2], 0.3]]),
    ping: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.7], [0.8, p[2], 0.4]]),
    foot: bandsAt([[0, p[1], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    dome: bandsAt([[0, p[2], 1]]),
    cap: bandsAt([[0, p[3], 1]]),
    blink_back: bandsAt([[0, p[1], 1]]),
    blink: bandsAt([[0, p[4], 1], [0.72, p[3], 1]]),
    arm: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    pop: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    out_spokes: fadeOut(p[2], 0.22),
    out_ring: fadeOut(p[2], 1),
    out_dome: bandsAt([[0, p[2], 1]]),
    out_dashes: fadeOut(p[3], 1),
  };
  for (let i = 0; i < DASHES; i++) g[`dash_${i}`] = bandsAt([[0, p[3], 1]]);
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
const dash = (i: number) => mesh({ procedural: 'crescent', radius: R * 0.9, width: 0.1, arc: 44, segments: 10 }, (360 / DASHES) * i + 45);
const flat = (texture: 'disc' | 'flash') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
const dome = { procedural: 'dome' as const, radius: 0.3, segments: 24 };

// Draw order (one order, emitter order): spokes, hazard ring and dashes, kicks and pings, then the mine from
// its foot up, the blink on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'spokes', phase: 'loop', ...at, ...cycle, size: R * 2, rotation: 30, sizeOverLifetime: still, render: flat('flash') },
  { id: 'ring_ink', phase: 'loop', ...at, ...cycle, sizeOverLifetime: still, ...ring(R - 0.1, R + 0.04) },
  { id: 'ring', phase: 'loop', ...at, ...cycle, sizeOverLifetime: still, ...ring(R - 0.07, R) },
  ...Array.from({ length: DASHES }, (_, i) => ({ id: `dash_${i}`, phase: 'loop' as const, ...at, ...cycle, sizeOverLifetime: still, ...dash(i) })),
  {
    // Kick: on each blink the hazard ring jumps outward and fades.
    id: 'kick', phase: 'loop', ...at, ...twice, lifetime: 0.4, sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 1.16]],
    ...ring(R - 0.06, R),
  },
  {
    // Sonar ping: a thin ring running from the mine out to the trigger ring on each blink.
    id: 'ping', phase: 'loop', ...at, ...twice, lifetime: PERIOD / 2, sizeOverLifetime: [[0, 0.22], [0.5, 0.8], [1, 1]],
    ...ring(R - 0.05, R),
  },
  // The mine: a dark foot, a dome and a cap, swelling on each blink.
  { id: 'foot', phase: 'loop', ...at, ...cycle, size: 0.82, sizeOverLifetime: THROB, render: flat('disc') },
  { id: 'dome', phase: 'loop', ...at, ...cycle, sizeOverLifetime: THROB, ...mesh(dome) },
  {
    // The fuse: a pale spike standing out of the dome's top.
    id: 'cap', phase: 'loop', ...at, ...cycle, sizeOverLifetime: THROB,
    ...mesh({ procedural: 'cone', radiusBottom: 0.1, radiusTop: 0, height: 0.46, segments: 12 }),
  },
  {
    // Blink: a four-point light that springs up out of the fuse and hangs over the dome, for each ping (outlined so it holds on white).
    id: 'blink_back', phase: 'loop', ...at, ...twice, lifetime: 0.3, size: 0.78, velocity: [0, 3.4, 0], gravity: 11,
    sizeOverLifetime: [[0, 0], [0.17, 0], [0.22, 1.2], [0.4, 1], [0.75, 0.85], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'blink', phase: 'loop', ...at, ...twice, lifetime: 0.3, size: 0.58, velocity: [0, 3.4, 0], gravity: 11,
    sizeOverLifetime: [[0, 0], [0.17, 0], [0.22, 1.2], [0.4, 1], [0.75, 0.85], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Fuse sparks: small stars spitting up off the fuse tip and falling back, between the blinks too.
    id: 'sparks', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 9, bursts: [], maxParticles: 6,
    lifetime: [0.4, 0.5], speed: [0.5, 0.9], size: [0.1, 0.14], rotation: [-30, 30], shape: { type: 'sphere', radius: 0.04 },
    velocity: [0, 2.6, 0], gravity: 7, sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the trigger ring snaps out from the mine to its radius, and the mine pops up past full size.
    id: 'arm', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.06], [0.85, 0.98], [1, 1]], ...ring(R - 0.07, R),
  },
  {
    id: 'pop', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.2], [0.4, 1.35], [0.7, 0.92], [1, 1]], ...mesh(dome),
  },
  // Outro: the marker fades out in steps while the mine sinks away (the loop layers end a few frames into the outro).
  { id: 'out_spokes', phase: 'outro', ...at, ...once(), lifetime: OUT, size: R * 2, rotation: 30, sizeOverLifetime: still, render: flat('flash') },
  { id: 'out_ring', phase: 'outro', ...at, ...once(), lifetime: OUT, sizeOverLifetime: [[0, 1], [1, 1.04]], ...ring(R - 0.07, R) },
  { id: 'out_dashes', phase: 'outro', ...at, ...once(), lifetime: OUT * 0.7, sizeOverLifetime: [[0, 1], [1, 0.9]], ...ring(R * 0.9 - 0.035, R * 0.9) },
  { id: 'out_dome', phase: 'outro', ...at, ...once(), lifetime: OUT * 0.8, sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]], ...mesh(dome) },
];

export default defineEffect({
  id: 'zone/mine',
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
