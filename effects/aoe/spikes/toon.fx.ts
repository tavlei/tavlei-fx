import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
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

/** Area radius (m): the edge ring shows it. */
const R = 1.4;
/** ring_hard's outer edge sits at 0.9 of the half size. */
const ringSize = (r: number) => (2 * r) / 0.9;
/** Spike mesh: a five-sided cone along +Y from the ground, 1 m tall at size 1. */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.16, radiusTop: 0, height: 1, segments: 5 };
/** Thinner centre spikes, so the centre cluster reads as separate blades, not one column. */
const SPIKE_THIN = { procedural: 'cone' as const, radiusBottom: 0.11, radiusTop: 0, height: 1, segments: 5 };
/** Two-band value strip along the cone (v up): white tip, a grey base band (linear luma 0.5) ~2 ramp stops darker. */
const BAND = { file: 'textures/toon/spike_band.png' };
/** Greys of linear luma k/4: with the `spike` material (ramp on luma, element gradient) grey k picks ramp stop k. */
const G = ['#000000', '#898989', '#bcbcbc', '#e1e1e1', '#ffffff'] as const;

// aoe/spikes, toon: a field of spikes bursts out of the ground over a circle. Anticipation: the edge ring snaps in and
// a dark crack star opens. Impact: a flash, the edge ring pops, a crown of tall spikes and a big centre cluster shoot up
// with a scale pop, dust puffs at their feet and chips fly. Hold: the spikes stand. Dissipation: the spikes sink
// (shrink) in turn, the decal fades last. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  // Ground decal: a dark spiky crack star, under everything.
  em({
    id: 'decal', phase: 'anticipation', lifetime: 1.45, size: ringSize(R) * 0.95, rotation: [0, 60],
    colorOverLifetime: bandsAt([[0, p[1], 0.7], [0.55, p[1], 0.45], [0.75, p[1], 0.25], [0.85, p[1], 0.1]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.05], [0.18, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'fill', phase: 'anticipation', lifetime: 0.4, size: ringSize(R) * 1.1,
    colorOverLifetime: bandsAt([[0, p[1], 0.35], [0.45, p[1], 0.15], [0.75, p[1], 0.07]]),
    sizeOverLifetime: [[0, 1.1], [0.35, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Telegraph: a dim, thin-valued ring snaps in (mid-dark band, so the spikes stay the brightest thing).
  em({
    id: 'tele', phase: 'anticipation', lifetime: 0.19, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1.2], [0.3, 0.97], [0.5, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Edge: dark back ring and a bright ring on top; pop on impact, then step out in alpha over frames 7-9.
  em({
    id: 'edge_back', phase: 'impact', lifetime: 1.0, size: ringSize(R) * 1.04,
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.25, p[0], 0.6], [0.55, p[0], 0.3], [0.78, p[0], 0.12]]),
    sizeOverLifetime: [[0, 1.15], [0.08, 0.97], [0.15, 1.04], [0.25, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'edge', phase: 'impact', lifetime: 1.0, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.25, p[1], 0.6], [0.55, p[1], 0.3], [0.78, p[1], 0.12]]),
    sizeOverLifetime: [[0, 1.15], [0.08, 0.97], [0.15, 1.04], [0.25, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Impact flash at the centre (two frames).
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.2, rotation: [0, 30],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Spikes. FXIR shapes are not flat on the ground, so the spikes spawn in a ball over the area and drop to the ground at
  // once (strong gravity, ground collision that stops them; the ones under the ground snap up to it), hidden (size 0)
  // until they stand. Then they grow out of the ground: flat cone meshes whose origin is the base, splayed a little.
  // Colour comes from the element ramp (material `spike`): gradient greys pick ramp stops (G4 white-hot pop, then light,
  // mid and dark as they sink).
  em({
    id: 'spikes', phase: 'impact', lifetime: [0.95, 1.05], size: [0.7, 1.0], maxParticles: 28,
    rotation3d: [[-15, 15], [0, 360], [-15, 15]],
    bursts: [{ time: 0, count: 12 }, { time: 0.06, count: 10 }], shape: { type: 'sphere', radius: R }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[4], 1], [0.3, G[3], 1], [0.55, G[2], 1], [0.8, G[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.11, 0], [0.15, 1.3], [0.3, 1.25], [0.4, 1], [0.72, 0.95], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE, texture: BAND, blend: 'alpha', intensity: 1, material: 'spike' },
  }),
  // Dust at the spikes' feet: flat puffs dropped to the ground that slide outward around the bases (low dampen), a
  // lighter mid band at low alpha, drawn under the spikes so they read as dust, not stains.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.6], size: [0.4, 0.5], speed: [1.8, 2.6], maxParticles: 16, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: R * 0.5 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 0.04, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[3], 0.5], [0.45, p[3], 0.3], [0.75, p[3], 0.12]]),
    sizeOverLifetime: [[0, 0], [0.1, 0], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'spikes_core', phase: 'impact', lifetime: [1.0, 1.1], size: [1.35, 1.65], maxParticles: 6,
    rotation3d: [[-20, 20], [0, 360], [-20, 20]],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.8 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[4], 1], [0.3, G[3], 1], [0.55, G[2], 1], [0.8, G[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.08, 0], [0.13, 1.3], [0.28, 1.25], [0.38, 1], [0.72, 0.95], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE_THIN, texture: BAND, blend: 'alpha', intensity: 1, material: 'spike' },
  }),
  // Chips thrown up by the spikes.
  em({
    id: 'chips', phase: 'impact', lifetime: [0.45, 0.6], size: [0.1, 0.15], speed: [2.5, 3.5], maxParticles: 20, rotation: [0, 360],
    bursts: [{ time: 0, count: 14 }], shape: { type: 'cone', angle: 50, radius: R * 0.6 }, space: 'world', gravity: 9,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'aoe/spikes',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'impact', start: 0.18, end: 0.36 },
    { name: 'hold', start: 0.36, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  materials: { spike: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] } },
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  lights: [{ id: 'spikes_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0.4]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 22, seconds: 0.3 }], hitstop: { seconds: 0.05 } },
});
