// zone/mine, toon (fire, ice, dark, holy, nature, poison, water): an armed mine on the ground. Intro: the mine pops up
// past full size and a ring snaps out to its trigger radius; loop: a small spiky charge (six-ray spikes, a lobed
// body, a pale cap) sits in a thin, steady trigger ring that marks the danger area for the whole life, a sonar ping
// spreads from the mine to the ring twice per cycle and a four-point light blinks over it on each ping; outro: the mine
// shrinks away and the ring fades. Defensive tier: muted, small. All flat alpha layers with dark backing, so the mine
// and the ring read on both backgrounds. Elevated rig view. Numbers are art, tuned by eye on the factory renders; none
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
const END = LOOP_END + 0.45;
/** Trigger ring diameter (m). */
const R = 2.6;
/** One particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
const still: [number, number][] = [[0, 1], [1, 1]];
/** Two pings per cycle: the mine swells a little on each. */
const THROB: [number, number][] = [[0, 1], [0.06, 1.12], [0.2, 1], [0.5, 1], [0.56, 1.12], [0.7, 1], [1, 1]];
/** The blink: a four-point light on at the start of each ping, off in between. */
const BLINK: [number, number][] = [[0, 0], [0.02, 1.2], [0.1, 1], [0.2, 0], [0.5, 0], [0.52, 1.2], [0.6, 1], [0.7, 0], [1, 0]];

const look = (p: Palette): Record<string, Gradient> => ({
  area: bandsAt([[0, p[1], 0.14]]),
  edge_back: bandsAt([[0, p[0], 0.85]]),
  edge: bandsAt([[0, p[2], 0.9]]),
  ping: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[2], 0.55]]),
  spikes_back: bandsAt([[0, p[0], 1]]),
  spikes: bandsAt([[0, p[2], 1]]),
  body_back: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  cap: bandsAt([[0, p[3], 1]]),
  blink_back: bandsAt([[0, p[1], 1]]),
  blink: bandsAt([[0, p[4], 1]]),
  arm_back: bandsAt([[0, p[0], 0.9]]),
  arm: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  pop: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  fade: bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.6], [0.8, p[1], 0.3]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const flat = (texture: 'disc' | 'ring_hard' | 'flash' | 'puff') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });

// Draw order (one order, emitter order): area fill, trigger ring, pings, then the mine from its spikes up, blink on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'area', phase: 'loop', ...at, ...cycle, size: R, sizeOverLifetime: still, render: flat('disc') },
  { id: 'edge_back', phase: 'loop', ...at, ...cycle, size: R + 0.12, sizeOverLifetime: still, render: flat('ring_hard') },
  { id: 'edge', phase: 'loop', ...at, ...cycle, size: R, sizeOverLifetime: still, render: flat('ring_hard') },
  {
    // Sonar ping: a ring spreading from the mine to the trigger ring, twice per cycle.
    id: 'ping', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }, { time: PERIOD / 2, count: 1 }],
    maxParticles: 2, speed: 0, lifetime: 0.55, size: R,
    sizeOverLifetime: [[0, 0.2], [0.6, 0.85], [1, 1]],
    render: flat('ring_hard'),
  },
  {
    // The mine: dark six-ray spikes, a lobed body with a dark rim, a cap; swells a little on each ping.
    id: 'spikes_back', phase: 'loop', ...at, ...cycle, size: 2.35, rotation: 15, sizeOverLifetime: THROB, render: flat('flash'),
  },
  { id: 'spikes', phase: 'loop', ...at, ...cycle, size: 2.05, rotation: 15, sizeOverLifetime: THROB, render: flat('flash') },
  { id: 'body_back', phase: 'loop', ...at, ...cycle, size: 1.5, sizeOverLifetime: THROB, render: flat('puff') },
  { id: 'body', phase: 'loop', ...at, ...cycle, size: 1.3, sizeOverLifetime: THROB, render: flat('puff') },
  { id: 'cap', phase: 'loop', ...at, ...cycle, size: 0.62, sizeOverLifetime: THROB, render: flat('disc') },
  {
    // Blink: a four-point light standing over the mine, on for each ping (outlined so it holds on white).
    id: 'blink_back', phase: 'loop', ...at, ...cycle, size: 1.0, sizeOverLifetime: BLINK,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'blink', phase: 'loop', ...at, ...cycle, size: 0.74, sizeOverLifetime: BLINK,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the trigger ring snaps out from the mine to its radius, and the mine pops up past full size.
    id: 'arm_back', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: R + 0.12,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.06], [0.85, 0.98], [1, 1]], render: flat('ring_hard'),
  },
  {
    id: 'arm', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: R,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.06], [0.85, 0.98], [1, 1]], render: flat('ring_hard'),
  },
  {
    id: 'pop', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: 1.5,
    sizeOverLifetime: [[0, 0.2], [0.4, 1.35], [0.7, 0.92], [1, 1]], render: flat('puff'),
  },
  {
    // Outro: the ring fades out in steps while the mine shrinks away (loop layers finish inside the outro).
    id: 'fade', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: R,
    sizeOverLifetime: [[0, 1], [1, 1.04]], render: flat('ring_hard'),
  },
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
