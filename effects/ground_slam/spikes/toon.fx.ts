import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Spike mesh: a five-sided cone along +Y from the ground, 1 m tall at size 1. */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.15, radiusTop: 0, height: 1, segments: 5 };
/** Two-band value strip along the cone (v up): white tip, a grey base band (linear luma 0.5) ~2 ramp stops darker; the
 * five ridges are inked black (ramp stop 0), so each spike carries a dark toon outline on any background. */
const BAND = { file: 'textures/toon/spike_band_edge.png' };
/** Debris chunk: a squat four-sided pyramid, low-poly rock. */
const CHUNK = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.12, height: 0.7, segments: 4 };
/** Greys of linear luma k/4: with the `spike` material (ramp on luma, element gradient) grey k picks ramp stop k. */
const G = ['#000000', '#898989', '#bcbcbc', '#e1e1e1', '#ffffff'] as const;

// ground_slam/spikes, toon: a slam that makes a crown of big spikes burst out of the ground around the point of
// contact. Anticipation: a dent and a telegraph ring pull in. Impact: a star flash and a short shock ring; spikes burst
// out of the contact point and fan outward (a tall core, then a leaning crown), each popping white-hot, overshooting
// and settling, two value bands each (light tip, darker base); dust
// puffs sit at their feet, chips fly, a dark crack star opens under it. Hold: the crown stands and cools band by band.
// Dissipation: the spikes sink into the ground, the crack fades last. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'crack', phase: 'impact', lifetime: 1.6, size: 2.8, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[0], 0.85], [0.6, p[0], 0.55], [0.85, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.2], [0.06, 1.05], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'dent', phase: 'anticipation', lifetime: 0.15, size: 1.4,
    colorOverLifetime: bandsAt([[0, p[1], 0.75], [0.5, p[0], 0.9]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'dent_ring', phase: 'anticipation', lifetime: 0.15, size: 2,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.8, size: 3.2,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.5, p[1], 0.85], [0.72, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.15], [0.2, 0.85], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Spikes: rooted at the point of contact and fanned outward (fixed lean, random heading), so each blade reads on its
  // own: a tall near-upright core and a wide crown of leaning spikes. Hidden (size 0) until they burst; they grow out
  // of the ground (cone origin = base), pop white-hot, overshoot ~1.3x for two frames and settle.
  em({
    id: 'spikes_inner', phase: 'impact', lifetime: [1.05, 1.15], size: [1.55, 1.85], maxParticles: 8,
    rotation3d: [0, [0, 360], [4, 14]],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, G[4], 1], [0.25, G[3], 1], [0.6, G[2], 1], [0.82, G[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.03, 0], [0.08, 1.3], [0.24, 1.25], [0.33, 1], [0.72, 0.95], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE, texture: BAND, blend: 'alpha', intensity: 1, material: 'spike' },
  }),
  em({
    id: 'spikes_outer', phase: 'impact', lifetime: [0.95, 1.05], size: [1.15, 1.45], maxParticles: 16,
    rotation3d: [0, [0, 360], [36, 52]],
    bursts: [{ time: 0.04, count: 8 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, G[4], 1], [0.25, G[3], 1], [0.6, G[2], 1], [0.82, G[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.03, 0], [0.08, 1.3], [0.26, 1.25], [0.35, 1], [0.72, 0.95], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE, texture: BAND, blend: 'alpha', intensity: 1, material: 'spike' },
  }),
  // Dust kick: big lobed puffs dropped to the ground that slide outward along it (low dampen), flat mid-value bands
  // stepping down in alpha; they outlive the spike pop (to ~frame 8).
  em({
    id: 'dust', phase: 'impact', lifetime: [0.8, 0.9], size: [0.6, 0.8], speed: [2, 3], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 0.04, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[2], 0.9], [0.62, p[1], 0.8], [0.82, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0], [0.04, 0], [0.12, 0.8], [0.4, 1.1], [1, 1.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Debris: low-poly rock chunks thrown up on the burst, tumbling, landing and dropping out in steps.
  em({
    id: 'debris', phase: 'impact', lifetime: [0.6, 0.75], size: [0.16, 0.26], speed: [2.5, 3.5], maxParticles: 8,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 3.5, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[2], 1], [0.5, G[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [0.75, 0.6], [0.9, 0.3], [1, 0]],
    render: { mode: 'mesh', mesh: CHUNK, texture: 'disc', blend: 'alpha', intensity: 1, material: 'spike' },
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.45, 0.6], size: [0.1, 0.15], speed: [2, 3.2], maxParticles: 16, rotation: [0, 360],
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 3, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 2.15, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.9], [0.8, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/spikes',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.7,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'impact', start: 0.15, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  materials: { spike: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] } },
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  lights: [{ id: 'slam_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0.4]], range: 3.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.16, frequency: 22, seconds: 0.3 }], hitstop: { seconds: 0.07 } },
});
