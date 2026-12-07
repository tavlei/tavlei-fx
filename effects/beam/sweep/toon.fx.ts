// beam/sweep, toon (fire, tech; damage): a beam that rakes the ground and leaves a burning line behind it, seen from
// above (rigView elevated). Anticipation: a banded orb swells on the caster's hand. Release: the beam slams into the
// ground at the start of the sweep: a star flash over a dark backing star and a flat shock ring. Hold: the beam end
// steps across the ground on twos (a stop-motion sweep, toon timing), each step a fresh three-band beam (dark sleeve,
// saturated body, light core) with a hit flare where it touches; the touched ground catches: flame tongues (three
// concentric bands) that flicker and burn down, embers rising off them and a scorch mark under them that outlives the
// flames. Tech swaps the flames for plasma licks in the tech ramp and adds rising scanline bars over the line. Dissipation:
// the beam cuts out, the line burns down from its oldest end, the scorch fades last.
// Alpha-blended flat bands with dark outer bands, so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Geometry: positions are local to the source, +X aimed at the target; the ground is 1 m below the source (the rig's
// hand height). Each beam step is a stretched disc capsule from the source to that step's ground point (spec/src/bands.ts
// `capsule`, flush end at the hand); each ground point is reached by an unseen carrier (`carry`) that fires the
// ground layers on its death.
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const ANT = 0.33;
const REL = 0.1;
const HOLD = 1.0;
const DIS = 1.0;
const T_HOLD = ANT + REL;
const T_DIS = T_HOLD + HOLD;
const STEP = 1 / 12;
const STEPS = 12; // beam steps over the hold
const CARRY_LIFE = 0.05;
const GROUND = -1;

/** The sweep path on the ground, local to the source. */
const START: Vec3 = [0.75, GROUND, 0.55];
const END: Vec3 = [2.75, GROUND, -0.45];
const at = (u: number): Vec3 => [START[0] + (END[0] - START[0]) * u, GROUND, START[2] + (END[2] - START[2]) * u];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const tech = el === 'tech';
  return {
    orb_back: bandsAt([[0, p[1], 1]]),
    orb: bandsAt([[0, p[2], 1], [0.55, p[3], 1], [0.85, p[4], 1]]),
    sleeve: bandsAt([[0, p[1], 1]]),
    body: bandsAt([[0, p[2], 1]]),
    core: bandsAt([[0, p[4], 1]]),
    hand: bandsAt([[0, p[3], 1]]),
    slam_back: bandsAt([[0, p[1], 1], [0.6, p[0], 0.7]]),
    slam: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 0.9]]),
    slam_ring: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    carrier: hidden,
    slam_carrier: hidden,
    hit_back: bandsAt([[0, p[1], 1]]),
    hit: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    scorch: tech
      ? bandsAt([[0, p[2], 0.75], [0.2, p[1], 0.7], [0.55, p[1], 0.42], [0.78, p[1], 0.18]])
      : bandsAt([[0, p[2], 0.8], [0.2, p[1], 0.75], [0.55, p[1], 0.45], [0.78, p[1], 0.2]]),
    flame_back: bandsAt([[0, p[1], 1], [0.75, p[1], 0.8]]),
    flame: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[1], 1]]),
    flame_core: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]),
    embers: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
    scan: tech ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]) : hidden,
    scan_back: tech ? bandsAt([[0, p[2], 1], [0.6, p[1], 0.7]]) : hidden,
  };
};
const LOOKS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = LOOKS.fire!;
const baseId = (id: string) => id.replace(/_\d+$/, '');

const one = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const } } as const;
const GROUND_SUBS = ['scorch', 'flame_back', 'flame', 'flame_core', 'embers', 'scan_back', 'scan', 'hit_back', 'hit'];

/** One beam step: three concentric stretched capsules from the source to the ground point at sweep share `u`. */
const beamStep = (i: number): Emitter[] => {
  const g = at(i / (STEPS - 1));
  return ([['sleeve', 0.2], ['body', 0.13], ['core', 0.055]] as const).map(([id, w], k) => {
    const c = capsule(g, [0, 0, 0], w, { reach: 0, drift: 0.05 });
    return {
      id: `${id}_${i}`, phase: 'hold', anchor: 'source', aim: true, ...one, space: 'local', maxParticles: 1,
      lifetime: STEP + 0.01, size: w, bursts: [{ time: i * STEP + CARRY_LIFE * 0.8, count: 1 }], velocity: c.velocity,
      colorOverLifetime: [],
      render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: k },
    } satisfies Emitter;
  });
};

/** Unseen carriers: two per beam step (the line stays continuous), each firing the ground layers where it lands. */
const CARRIERS = STEPS * 2 - 1;
const carrier = (j: number): Emitter => ({
  id: `carrier_${j}`, phase: 'hold', anchor: 'source', aim: true, ...one, space: 'local', maxParticles: 1,
  lifetime: CARRY_LIFE, size: 0.01, bursts: [{ time: (j * STEP) / 2, count: 1 }],
  velocity: carry(at(j / (CARRIERS - 1)), CARRY_LIFE), colorOverLifetime: [],
  subEmitters: GROUND_SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** The slam at the start point: its own carrier in the release phase. */
const SLAM_SUBS = ['slam_ring', 'slam_back', 'slam'];

/** Flame tongue: a stretched streak whose round head sits on the ground and whose taper points up (a slow downward
 * drift sets the axis); it flares up, flickers and burns down. Three concentric widths share the head. */
const tongue = (id: string, size: [number, number], len: number, life: [number, number], order: number): Emitter => ({
  id, sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 60,
  lifetime: life, size, bursts: [{ time: 0, count: 1 }], velocity: [0, -0.04, 0],
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.2], [0.08, 1.25], [0.2, 0.9], [0.35, 1.08], [0.5, 0.86], [0.65, 1], [0.82, 0.62], [1, 0]],
  render: { mode: 'stretched', stretch: len / 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // Ground layers first (order -1 and 0), back to front.
  {
    // Scorch: a lobed mark flat on the ground, hot at first, cooling to dark red and fading last.
    id: 'scorch', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 30, rotation: [0, 360],
    lifetime: [0.82, 0.9], size: [0.42, 0.5], bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.1, 1.1], [0.3, 1], [1, 0.85]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Slam shock ring, flat on the ground at the start point.
    id: 'slam_ring', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 1,
    lifetime: 0.3, size: 1.6, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  tongue('flame_back', [0.36, 0.44], 0.3, [0.68, 0.8], 0),
  tongue('flame', [0.26, 0.31], 0.22, [0.6, 0.72], 0),
  tongue('flame_core', [0.13, 0.16], 0.1, [0.38, 0.46], 0),
  {
    id: 'embers', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 50,
    lifetime: [0.45, 0.7], speed: [0.3, 0.7], size: [0.045, 0.065], bursts: [{ time: 0.05, count: 2 }],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Tech only: scanline bars rising off the line (flat horizontal cylinders along the aimed axis).
    id: 'scan_back', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 60,
    lifetime: 0.36, size: 1, bursts: [{ time: 0.04, count: 1 }, { time: 0.2, count: 1 }], rotation3d: [90, 0, -90],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [-0.15, 1.5, 0], colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.034, radiusTop: 0.034, height: 0.32, segments: 12 }, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'scan', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 60,
    lifetime: 0.3, size: 1, bursts: [{ time: 0.04, count: 1 }, { time: 0.2, count: 1 }], rotation3d: [90, 0, -90],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [-0.15, 1.5, 0], colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.02, radiusTop: 0.02, height: 0.3, segments: 12 }, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Anticipation: a banded orb swells on the hand over a dark backing disc.
  {
    id: 'orb_back', phase: 'anticipation', anchor: 'source', ...one, space: 'local', maxParticles: 1,
    lifetime: ANT + 0.02, size: 0.52, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.85], [0.9, 1.15], [1, 0.7]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'orb', phase: 'anticipation', anchor: 'source', ...one, space: 'local', maxParticles: 1,
    lifetime: ANT + 0.02, size: 0.4, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.85], [0.9, 1.15], [1, 0.7]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Release: the beam slams into the start point (the first step, held through the release), the slam fires there.
  ...beamStep(0).map((e) => ({ ...e, id: e.id.replace(/_0$/, '_slam'), phase: 'release' as const, lifetime: REL + 0.01, bursts: [{ time: 0, count: 1 }] })),
  {
    id: 'slam_carrier', phase: 'release', anchor: 'source', aim: true, ...one, space: 'local', maxParticles: 1,
    lifetime: 0.034, size: 0.01, bursts: [{ time: 0, count: 1 }], velocity: carry(START, 0.034), colorOverLifetime: [],
    subEmitters: SLAM_SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Hold: the stepped beam and the carriers that set the ground alight.
  ...Array.from({ length: STEPS }, (_, i) => beamStep(i)).flat(),
  ...Array.from({ length: CARRIERS }, (_, j) => carrier(j)),
  {
    id: 'hand', phase: 'hold', anchor: 'source', ...one, space: 'local', loop: true, maxParticles: 4, rotation: [0, 60],
    lifetime: STEP + 0.01, size: [0.4, 0.48], rate: 12, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Hit flare at each touched point: a dark backing disc and a light star, one step long.
  {
    id: 'hit_back', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 4,
    lifetime: STEP, size: 0.42, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'hit', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 4, rotation: [0, 60],
    lifetime: STEP, size: 0.5, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'slam_back', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 1, rotation: 12,
    lifetime: 0.2, size: 1.55, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'slam', sub: true, anchor: 'source', ...one, space: 'world', maxParticles: 1, rotation: 12,
    lifetime: 0.2, size: 1.3, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    // The origin star stays with the beam until it is gone, shrinking out.
    id: 'hand_off', phase: 'dissipation', anchor: 'source', ...one, space: 'local', maxParticles: 1, rotation: 30,
    lifetime: 0.2, size: 0.46, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Dissipation: the beam's last stand at the end point thins out, outer band first.
  ...beamStep(STEPS - 1).map((e, k) => ({
    ...e, id: e.id.replace(/_\d+$/, '_off'), phase: 'dissipation' as const, lifetime: 0.14 - k * 0.035,
    size: (e.size as number) * 0.5, bursts: [{ time: 0, count: 1 }],
  })),
];

const grad = (L: Record<string, Gradient>, id: string): Gradient => {
  const b = baseId(id);
  return L[b] ?? L[b.replace(/_(slam|off)$/, '')]!;
};

export default defineEffect({
  id: 'beam/sweep',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_DIS + DIS,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: ANT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: T_DIS + DIS },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, L]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, grad(L, e.id)])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grad(BASE, e.id) })),
});
