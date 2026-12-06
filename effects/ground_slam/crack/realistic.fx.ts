// ground_slam/crack, realistic: a fist or hammer drives into the ground at the caster and the ground splits forward.
// Anticipation: the ground under the blow darkens and a few loose pebbles hop as the weight comes down. Impact: a hot
// flash smeared flat along the ground (never a disc), a dust blast thrown up at about 45 degrees and rock chunks that
// arc, bounce once and settle. Then the fissure rips forward from the crater: a jagged main run with uneven branches
// splitting off it and a short tear behind, every segment opening in turn (the rip runs at about 9 m/s). Each segment
// is a dark torn lip on the ground with a glowing seam inside it that cools and breaks into a ragged line. Three vents
// along the crack breathe out puffs of smoke (soot, ozone haze, frost vapour or dust by element) and spit their element:
// fire embers, lightning crackle, ice glints and shards, earth grit. Dust rolls along the crack and lingers; the torn
// mark stays to the end. Positions along the crack come from invisible carriers that fly to a point and spawn the
// segment there on death. Elevated rig view. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'earth' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['earth', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element: seam glow (white-hot, light, mid, low), flash, smoke (light, dark), torn mark, jet (hot, cool). */
interface Pal { seam: [string, string, string, string]; smoke: [string, string]; mark: string; jet: [string, string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps; smoke is the desaturated, darker version (style guide: smoke never brighter than the hit)
  earth: { seam: ['#f7ecc8', '#dcc07a', '#b0803c', '#6b4a26'], smoke: ['#7a6a58', '#57493a'], mark: '#1c140c', jet: ['#5a4632', '#3e3022', '#2a1c10'] },
  fire: { seam: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#5a504a', '#3a322e'], mark: '#1e0e0a', jet: ['#fff2c8', '#ffb23a', '#a3200c'] },
  lightning: { seam: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#727688', '#53566a'], mark: '#14122a', jet: ['#fbfcff', '#cfe0ff', '#5148c8'] },
  ice: { seam: ['#f2fcff', '#b5ebf7', '#5ec4e6', '#2a6f9c'], smoke: ['#6a8496', '#4a6476'], mark: '#0c1e2e', jet: ['#f2fcff', '#b5ebf7', '#2a6f9c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal, el: El) => Gradient> = {
  carrier: () => HIDDEN,
  press: (p) => g([0, p.mark, 0], [0.5, p.mark, 0.35], [1, p.mark, 0.6]),
  pebbles: () => g([0, '#6e5e50', 1], [0.85, '#5a4c40', 1], [1, '#5a4c40', 0]),
  // the flash smeared flat along the ground: white-hot for a frame, then the element's light
  smear: (p) => g([0, '#ffffff', 1], [0.3, p.seam[0], 0.85], [0.7, p.seam[1], 0.3], [1, p.seam[2], 0]),
  core: (p) => g([0, '#ffffff', 1], [0.25, p.seam[0], 0.9], [0.6, p.seam[1], 0.4], [1, p.seam[2], 0]),
  crater: (p) => g([0, p.mark, 0.7], [0.02, p.mark, 0.92], [0.75, p.mark, 0.8], [1, p.mark, 0]),
  // a torn lip: dark, a bit wider than the seam, stays
  lip: (p) => g([0, p.mark, 0], [0.04, p.mark, 0.9], [0.75, p.mark, 0.75], [1, p.mark, 0]),
  // the glowing seam: opens white-hot, cools down the element ramp and breaks up
  seam: (p) => g([0, p.seam[0], 1], [0.15, p.seam[1], 0.95], [0.45, p.seam[2], 0.7], [0.8, p.seam[3], 0.35], [1, p.seam[3], 0]),
  // dust blast and rolling dust: darker than the flash, smooth fade
  blast: (p) => g([0, p.smoke[1], 0.55], [0.06, p.smoke[0], 0.6], [0.4, p.smoke[1], 0.4], [1, p.smoke[1], 0]),
  roll: (p) => g([0, p.smoke[1], 0], [0.12, p.smoke[1], 0.42], [0.55, p.smoke[0], 0.22], [1, p.smoke[0], 0]),
  // vent puffs: start thin, thicken, climb and thin out
  vent: (p) => g([0, p.smoke[1], 0], [0.12, p.smoke[1], 0.42], [0.5, p.smoke[0], 0.26], [1, p.smoke[0], 0]),
  pool: (p) => g([0, p.seam[0], 0.9], [0.3, p.seam[1], 0.6], [1, p.seam[2], 0]),
  rocks: () => g([0, '#7a6a5c', 1], [0.85, '#5c4e42', 1], [1, '#5c4e42', 0]),
  // vent jets: additive for the hot elements, alpha grit for earth and ice shards
  glints: (p, el) => (el === 'earth' ? HIDDEN : el === 'ice'
    ? g([0, p.jet[0], 1], [0.5, p.jet[1], 0.8], [1, p.jet[2], 0])
    : g([0, p.jet[0], 1], [0.35, p.jet[1], 1], [0.75, p.jet[2], 0.7], [1, p.jet[2], 0])),
  grit: (p, el) => (el === 'earth' ? g([0, p.jet[0], 1], [0.7, p.jet[1], 1], [1, p.jet[2], 0])
    : el === 'ice' ? g([0, '#e4f6fc', 0.95], [0.6, '#9ad4ea', 0.85], [1, '#5ec4e6', 0]) : HIDDEN),
  sparks: (p) => g([0, '#ffffff', 1], [0.25, p.seam[0], 1], [0.65, p.seam[1], 0.85], [1, p.seam[2], 0]),
  haze: () => g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [0.6, '#ffffff', 0.45], [1, '#ffffff', 0]),
};

type Layer = Emitter & { look: string };
const DEG = 180 / Math.PI;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Ground direction at `deg` around +y from +x (positive turns away from the camera). */
const ground = (deg: number): V3 => [r3(Math.cos(deg / DEG)), 0, r3(-Math.sin(deg / DEG))];

/** Held streaks drift this slowly (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.05;
/** The rip runs forward at this speed (m/s). */
const RIP = 9;
/** Crack scale: the drawn path is this much longer than the step lengths below. */
const K = 1.05;

/** One crack segment: start point, direction (deg), length, width scale. */
interface Seg { at: V3; deg: number; len: number; w: number; t: number }
/** Walk a jagged path from `from`: [deg, len] steps; width tapers from w0 to w1; time grows with distance. */
function path(from: V3, t0: number, steps: [number, number][], w0: number, w1: number): Seg[] {
  const out: Seg[] = [];
  let at = from;
  let t = t0;
  steps.forEach(([deg, len], i) => {
    const w = w0 + ((w1 - w0) * i) / Math.max(1, steps.length - 1);
    len *= K;
    out.push({ at, deg, len, w, t });
    const d = ground(deg);
    at = [r3(at[0] + d[0] * len), 0, r3(at[2] + d[2] * len)];
    t += len / RIP;
  });
  return out;
}
const endT = (s: Seg) => s.t + s.len / RIP;
const endOf = (s: Seg): V3 => { const d = ground(s.deg); return [r3(s.at[0] + d[0] * s.len), 0, r3(s.at[2] + d[2] * s.len)]; };

// The main run forward, jagged, slightly away from the camera; then branches off its joints, a tear behind, two stubs.
const MAIN = path([0, 0, 0], 0.03, [[10, 0.34], [-12, 0.3], [20, 0.33], [-4, 0.3], [24, 0.27], [-10, 0.25], [14, 0.2]], 1, 0.45);
const BRANCH_A = path(endOf(MAIN[1]!), endT(MAIN[1]!) + 0.02, [[58, 0.26], [34, 0.22], [66, 0.15]], 0.7, 0.35);
const BRANCH_B = path(endOf(MAIN[3]!), endT(MAIN[3]!) + 0.02, [[-48, 0.24], [-26, 0.2], [-52, 0.13]], 0.65, 0.3);
const BRANCH_C = path(endOf(MAIN[4]!), endT(MAIN[4]!) + 0.03, [[56, 0.2], [30, 0.12]], 0.5, 0.3);
const BACK = path([0, 0, 0], 0.05, [[172, 0.3], [150, 0.22], [176, 0.14]], 0.75, 0.35);
const STUBS = [...path([0, 0, 0], 0.04, [[104, 0.22], [80, 0.12]], 0.6, 0.35), ...path([0, 0, 0], 0.05, [[-100, 0.2], [-122, 0.12]], 0.6, 0.35)];
const SEGS: Seg[] = [...MAIN, ...BRANCH_A, ...BRANCH_B, ...BRANCH_C, ...BACK, ...STUBS];

/** A streak lying on the ground from `s.at` along its direction; `over` extends it so neighbours overlap at joints. */
const lying = (id: string, look: string, s: Seg, width: number, over: number, life: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => {
  const d = ground(s.deg);
  const len = s.len * over;
  return {
    sub: true, id, look, anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: life, size: width, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [r3(-d[0] * CREEP), 0, r3(-d[2] * CREEP)],
    render: { mode: 'stretched', stretch: r3((len - width) / CREEP), texture: tex, blend, intensity, ...extra },
  };
};

/** Vents sit on these main-run joints (index into MAIN): smoke breathes out of them and their element spits out. */
const VENTS = [1, 3, 5];

const segLayers: Layer[] = SEGS.flatMap((s, i): Layer[] => {
  // the lip starts a hair back so the seam's head sits inside the dark tear, not on bare ground
  const subs: Layer[] = [
    lying(`lip_${i}`, 'lip', s, 0.3 * s.w + 0.07, 1.3, 2.4 - s.t, 'spark', 'alpha', 1, { order: -1, material: 'lip_tear' }),
    lying(`seam_${i}`, 'seam', s, 0.11 * s.w + 0.035, 1.25, 1.15 - s.t * 0.5, 'spark', 'additive', 2.0, { material: 'seam_erode' }),
  ];
  const vent = MAIN.indexOf(s) >= 0 && VENTS.includes(MAIN.indexOf(s)) ? VENTS.indexOf(MAIN.indexOf(s)) : -1;
  if (vent >= 0) {
    const t0 = vent * 0.05;
    subs.push(
      {
        sub: true, id: `vent_${vent}`, look: 'vent', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
        bursts: [0.04, 0.12, 0.2, 0.3, 0.42, 0.56, 0.72, 0.9].map((t, k) => ({ time: r3(t + t0), count: k < 3 ? 2 : 1 })), lifetime: [1.2, 1.6], speed: [0.03, 0.08],
        size: [0.24, 0.32], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [],
        velocity: [0.04, 0.7, -0.02], sizeOverLifetime: [[0, 0.45], [0.35, 1.1], [1, 2.1]],
        render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
      },
      {
        sub: true, id: `glints_${vent}`, look: 'glints', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
        bursts: [{ time: 0.02, count: 6 }, { time: 0.14 + t0, count: 4 }, { time: 0.36 + t0, count: 4 }], lifetime: [0.25, 0.55], speed: [0.8, 2.0], size: [0.016, 0.03],
        shape: { type: 'cone', angle: 28, radius: 0.05 }, space: 'world', colorOverLifetime: [], gravity: 1.5,
        noise: { strength: 0.8, frequency: 3, scrollSpeed: 1.5, octaves: 2 },
        render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.2 },
      },
      {
        sub: true, id: `grit_${vent}`, look: 'grit', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
        bursts: [{ time: 0.01, count: 7 }, { time: 0.2 + t0, count: 3 }], lifetime: [0.45, 0.7], speed: [1.6, 2.6], size: [0.022, 0.04],
        shape: { type: 'cone', angle: 22, radius: 0.05 }, space: 'world', colorOverLifetime: [], gravity: 9.8,
        collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.4 },
        render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
      },
    );
  }
  const head = subs.map((l) => ({ trigger: 'death' as const, emitter: l.id }));
  // segments that start at the crater need no carrier: they ride a carrier that does not move
  const carrier: Layer = {
    id: `carrier_${i}`, look: 'carrier', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1,
    bursts: [{ time: 0, count: 1 }], speed: 0, lifetime: r3(Math.max(0.01, s.t)), size: 0.01, shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], velocity: [r3(s.at[0] / Math.max(0.01, s.t)), 0, r3(s.at[2] / Math.max(0.01, s.t))], subEmitters: head,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  };
  return [carrier, ...subs];
});

const layers: Layer[] = [
  {
    // the crater bite under the blow, ragged, stays
    id: 'crater', look: 'crater', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 2.4, size: 1.0, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.03, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'crater' },
  },
  {
    // anticipation: the ground under the blow darkens as the weight comes down
    id: 'press', look: 'press', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, size: 0.9, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.3], [1, 0.75]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'lip_erode' },
  },
  {
    // anticipation: loose pebbles hop on the trembling ground
    id: 'pebbles', look: 'pebbles', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.02, count: 4 }, { time: 0.07, count: 3 }], lifetime: [0.12, 0.16], speed: [0.4, 0.8], size: [0.03, 0.05], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.9, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...segLayers,
  {
    // the dust blast at contact: up and out at about 45 degrees, mostly forward with the crack, then sinking and spreading
    id: 'blast', look: 'blast', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0, count: 8 }, { time: 0.04, count: 3 }], lifetime: [1.1, 1.5], speed: [0.3, 0.7], size: [0.26, 0.38], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0.5, 0.7, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // dust rolling low along the crack as it opens, lingering longest
    id: 'roll', look: 'roll', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.05, count: 4 }, { time: 0.12, count: 4 }, { time: 0.2, count: 3 }], lifetime: [1.6, 2.1], speed: [0.03, 0.1], size: [0.26, 0.4], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [1.0, 0.12, -0.15],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // rock chunks heaved up by the blow and along the first metre of the crack: arc, bounce once, settle
    id: 'rocks', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0, count: 9 }, { time: 0.06, count: 5 }], lifetime: [0.8, 1.2], speed: [1.4, 2.6], size: [0.07, 0.14],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'cone', angle: 45, radius: 0.2 }, space: 'world', colorOverLifetime: [],
    velocity: [0.8, 0.8, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.35 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0.1, height: 0.7, segments: 4 }, texture: 'noise', blend: 'alpha', intensity: 1 },
  },
  {
    // hot sparks off the contact, flung mostly forward in a fan, falling and skipping
    id: 'sparks', look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0, count: 22 }], lifetime: [0.3, 0.65], speed: [2.2, 4.5], size: [0.016, 0.03],
    shape: { type: 'cone', angle: 60, radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [1.4, 0.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
  ...([[3.6, 0.012, 0.55], [-2.6, -0.01, 0.4]] as const).map(([vx, vz, size], i): Layer => ({
    // the flash smeared flat along the ground both ways (one frame white, a second cooling), not a disc
    id: `smear_${i}`, look: 'smear', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.11, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [vx, 0.02, vz],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  })),
  {
    // a hot pool of light on the ground at the contact, ragged, two or three frames
    id: 'pool', look: 'pool', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.2, size: 0.75, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'flash_breakup' },
  },
  {
    id: 'core', look: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, size: 0.36, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 0.3, 0],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1, material: 'flash_breakup' },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.02, count: 1 }],
    lifetime: 0.9, size: 1.5, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0.4, 0.35, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, LOOKS[l.look]!(PAL[el], el)]));
const emitters: Emitter[] = layers.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('earth')[e.id]! }));

export default defineEffect({
  id: 'ground_slam/crack',
  style: 'realistic',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'impact', start: 0.16, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // the seam's glow breaks into a ragged, broken line as it cools
    seam_erode: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 4, scroll: [0, 0] },
        { node: 'noise', scale: 3.5, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'dissolve', from: 0.02, to: 0.7, edge: 0.08, edgeColor: '#ffffff' },
      ],
    },
    // the torn lip and crater: ragged edges, eaten away slowly at the end
    lip_erode: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
        { node: 'soft', distance: 0.1 },
      ],
    },
    // smoke and dust: warped soft blobs whose edges are eaten by noise as they thin
    smoke: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
        { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.22, edge: 0.45, edgeColor: '#4a4038' },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // the crater bite: lumpy, warped soft edge, never a clean disc
    crater: {
      nodes: [
        { node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] },
        { node: 'soft', distance: 0.1 },
      ],
    },
    // a torn line: the tapered streak with a slightly wavering edge, eaten away only at the very end
    lip_tear: {
      nodes: [
        { node: 'distortion', strength: 0.08, scale: 5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.25, edge: 0.04, edgeColor: '#2a2420' },
        { node: 'soft', distance: 0.1 },
      ],
    },
    flash_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.25, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 2, seed: 2 },
        { node: 'dissolve', from: 0, to: 0.5, edge: 0.1, edgeColor: '#ffffff' },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'split', anchor: 'target', phase: 'impact', color: 'element', range: 2.5, intensity: [[0, 3], [0.2, 1.4], [0.6, 0.6], [1, 0.2]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.07 } },
});
