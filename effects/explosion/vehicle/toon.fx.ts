// explosion/vehicle, toon: a vehicle's fuel tank goes up (game_changer intensity). Anticipation: the fuel catches, two
// small fire pops at the base and a few sparks. Impact: a big six-ray flash with a dark backing star, a fat shock ring
// with an outline band, and a wide, low fuel blast: flat-banded lobes thrown out sideways along the ground. Hold: a
// big fireball lifts off the blast and rolls upward, swelling at the top (mushrooming) in three flat bands (dark-red
// outer lobes, orange, a cream core that dies first), turning into a dark smoke cap that keeps rising and outlives the
// fire. Flying debris: dark wreck pieces tumble out on high arcs trailing smoke ribbons, hot fragments rain and skip.
// Linger and dissipation: the wreck keeps burning, small flame tongues at the base (two bands) under a thin column of
// lobed smoke, dying down to the end.
// Light-background read: alpha-blended flat bands, outer bands the darkest; the only additive layer is a low glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light; smoke (light, dark) and wreck metal (a dark slate, not black). */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string]; metal: string }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#8c7a82', '#685860'], metal: '#4a3e44' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke, metal }: { p: Palette; smoke: readonly [string, string]; metal: string }): Record<string, Gradient> => ({
  pops: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  cap: bandsAt([[0, smoke[0], 1], [0.5, smoke[1], 1], [0.82, smoke[1], 0.8], [0.93, smoke[1], 0.55]]),
  wreck_smoke: bandsAt([[0, smoke[1], 1], [0.4, smoke[0], 1], [0.85, smoke[0], 0.55]]),
  glow: [{ t: 0, color: p[3], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
  ring_outline: bandsAt([[0, p[0], 1], [0.3, p[0], 0.6], [0.65, p[0], 0.3]]),
  ring: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 0.75]]),
  blast: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  blast_core: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  ball: bandsAt([[0, p[2], 1], [0.42, p[1], 1], [0.68, smoke[0], 1]]),
  ball_mid: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  ball_core: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  flames: bandsAt([[0, p[2], 1], [0.65, p[1], 1]]),
  flames_core: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  debris: bandsAt([[0, metal, 1]]),
  wreck: bandsAt([[0, metal, 1]]),
  debris_trail: bandsAt([[0, smoke[1], 1], [0.7, smoke[0], 1]]),
  fragments: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1], [0.85, p[1], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const T = 0.15; // impact time

/** Flat fan: `n` copies of an emitter, each thrown along its own horizontal direction (FXIR shapes spread in the
 * camera plane; a blast flat along the ground needs a velocity per direction). Copies keep the base id's gradient. */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });
const baseId = (id: string) => id.replace(/_\d+$/, '');
const smokeTrail = { lifetime: 0.35, width: [[0, 1], [0.5, 0.7], [1, 0.1]] as [number, number][], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 };

/** Rising fireball: lobes born together lift at `RISE` m/s and spread out as they go, so the ball swells at the top. */
const RISE = 2.7;

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: smoke behind, the blast and the rising ball from the outer band in, flash on top.
const emitters: Emitter[] = [
  {
    // Smoke cap: lobes hidden in the fireball, swelling out of it as it cools, rising on; the last of the blast to go.
    id: 'cap', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [1.7, 1.85], speed: [0.35, 0.6], size: [0.85, 1.0], bursts: [{ time: 0.04, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 2.7, 0], gravity: 1.6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.18, 0], [0.32, 0.8], [0.7, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Burning wreck smoke: a thin column of lobed puffs climbing from the base while it burns.
    id: 'wreck_smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 16, speed: [0.1, 0.25], rate: 9,
    lifetime: [0.95, 1.15], size: [0.42, 0.55], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.9], [0.75, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation: the fuel catches, two small fire pops at the base.
    id: 'pops', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 3,
    lifetime: [0.12, 0.16], speed: [0.4, 0.7], size: [0.4, 0.5], bursts: [{ time: 0.01, count: 1 }, { time: 0.07, count: 2 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Shock ring, outline band behind: fat, snaps out, fades over a few frames.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.32, size: 3.0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.32, size: 2.82, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow over the blast: additive, smaller than the fireball.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.45, size: 3.0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  // Fuel blast: wide, low lobes thrown out sideways along the ground; short-lived.
  ...fan({
    id: 'blast', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.36, 0.44], speed: [0, 0.3], size: [0.85, 1.0], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.5, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 8, 2.4, 0.25),
  {
    id: 'blast_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.22, 0.28], speed: [0.8, 1.3], size: [0.8, 0.95], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Rising fireball, outer band: big lobes that lift off together and spread as they climb (mushrooming top).
    id: 'ball', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.85, 1.0], speed: [0.5, 0.8], size: [1.05, 1.3], bursts: [{ time: 0.02, count: 10 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, RISE, 0], gravity: 2.2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.55, 1.15], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ball_mid', phase: 'impact', anchor: 'target', ...once, maxParticles: 8,
    lifetime: [0.52, 0.6], speed: [0.35, 0.6], size: [0.85, 1.0], bursts: [{ time: 0.02, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [0, RISE, 0], gravity: 2.2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.55, 1.0], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first band of the ball to die.
    id: 'ball_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.34, 0.42], speed: [0.15, 0.3], size: [0.75, 0.85], bursts: [{ time: 0.02, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, RISE, 0], gravity: 2.2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.6, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Burning wreck, outer flame band: a dense stream of discs that stretch and shrink as they rise (tongues to points).
    id: 'flames', phase: 'hold', anchor: 'target', loop: false, maxParticles: 60, speed: 0, rate: 70,
    lifetime: [0.4, 0.5], size: [0.3, 0.36], bursts: [], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.9, 0], gravity: -3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flames_core', phase: 'hold', anchor: 'target', loop: false, maxParticles: 40, speed: 0, rate: 50,
    lifetime: [0.28, 0.34], size: [0.22, 0.26], bursts: [], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.8, 0], gravity: -2.6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The wreck: a few dark twisted pieces dropped at the base, lying there under the flames to the end.
    id: 'wreck', phase: 'impact', anchor: 'target', ...once, maxParticles: 4,
    lifetime: 2.05, speed: [0.3, 0.6], size: [0.32, 0.42], bursts: [{ time: 0.02, count: 4 }],
    rotation3d: [[60, 120], [0, 180], [0, 60]],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.5, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.9, 1], [1, 0.6]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Flying debris: dark wreck pieces tumbling out on high arcs, each trailing a smoke ribbon.
    id: 'debris', phase: 'impact', anchor: 'target', ...once, maxParticles: 8,
    lifetime: [1.0, 1.25], speed: [2.6, 3.4], size: [0.22, 0.3], bursts: [{ time: 0.01, count: 6 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 3.2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.9, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // The smoke ribbons behind the debris (same flight: no spread in speed would keep them glued, so they ride their
    // own pieces: a carrier per ribbon, drawn as a small dark disc head).
    id: 'debris_trail', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.7, 0.85], speed: [3.2, 4.2], size: [0.1, 0.12], bursts: [{ time: 0.01, count: 5 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 3.6, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, trail: smokeTrail, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Fragments: hot tapered streaks flung out, raining and skipping off the ground.
    id: 'fragments', phase: 'impact', anchor: 'target', ...once, maxParticles: 18,
    lifetime: [0.5, 0.65], speed: [2.6, 3.4], size: [0.08, 0.11], bursts: [{ time: 0, count: 16 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 2.8, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a big six-ray star over a darker backing star; one or two frames of white.
    id: 'flash_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.16, size: 3.0, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.16, size: 2.6, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

/** The wreck burns on through linger and dissipation with fewer, smaller tongues (copies of the hold flames). */
const later = (id: string, phase: 'linger' | 'dissipation', k: number): Emitter => {
  const e = emitters.find((x) => x.id === id)!;
  const s = e.size as [number, number];
  return { ...e, id: `${id}_${phase === 'linger' ? 1 : 2}`, phase, rate: Math.round(e.rate * k), size: [s[0] * (0.6 + 0.4 * k), s[1] * (0.6 + 0.4 * k)] };
};
emitters.push(later('flames', 'linger', 0.7), later('flames_core', 'linger', 0.7), later('flames', 'dissipation', 0.4), later('flames_core', 'dissipation', 0.4));

export default defineEffect({
  id: 'explosion/vehicle',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.3 }], hitstop: { seconds: 0.06 } },
});
