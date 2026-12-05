// portal/ground, toon (arcane, dark, holy, tech, void; idle): a gate lying open on the ground. A flat disc (the way
// through: dark for most elements, light for holy) sits inside a fat hard rim with a dark outline; hard rings keep
// sliding from the rim into the centre and shrinking away (the pull of the swirl), small crescents flick around inside
// it, and stars lift off the rim and rise. It pops open with a scale overshoot (intro), holds as a seamless loop (every
// layer is a steady stream of short lives with constant look), and snaps shut by shrinking to the centre (outro).
// Alpha-blended flat bands with a dark outline throughout, so it reads on dark and light ground alike. Previewed from
// the elevated rig view. One look, recoloured per element. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
};
/** The way through: a dark hole, except holy, which opens onto light. */
const HOLE: Record<string, (p: Palette) => [string, string]> = {
  holy: (p) => [p[3], p[4]],
};
const hole = (el: string, p: Palette) => (HOLE[el] ?? ((q: Palette) => [q[0], q[1]]))(p);

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.35;
const LOOP_END = 3.35;
const END = 3.75;

const gradients = (el: string, p: Palette): Record<string, Gradient> => {
  const [h0, h1] = hole(el, p);
  const g: Record<string, Gradient> = {
    rim_back: bandsAt([[0, p[0], 1]]),
    rim: bandsAt([[0, p[2], 1]]),
    rim_hi: bandsAt([[0, p[3], 1]]),
    hole: bandsAt([[0, h0, 0.95]]),
    hole_in: bandsAt([[0, h1, 0.95]]),
    pull: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]),
    flicks: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
    motes_back: bandsAt([[0, p[0], 1], [0.7, p[1], 0.8]]),
    motes: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
  // Intro and outro copies of the steady layers share their colours.
  for (const id of ['rim_back', 'rim', 'rim_hi', 'hole']) {
    g[`${id}_open`] = g[id]!;
    g[`${id}_shut`] = g[id]!;
  }
  return g;
};

/** A flat layer that never blinks: renewed steadily, constant size and colour (overlapping copies look like one);
 * short lives, so it is gone soon after the loop ends and the outro copy can shrink. */
const steady = (id: string, size: number, texture: 'ring_hard' | 'disc', order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: 0.12, speed: 0, size, rate: 12, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  render: { mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order },
});
/** The same layer popping open with an overshoot, or snapping shut to the centre. */
const once = (e: Emitter, kind: 'open' | 'shut'): Emitter => ({
  ...e, id: `${e.id}_${kind}`, phase: kind === 'open' ? 'intro' : 'outro', loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: kind === 'open' ? INTRO + 0.02 : END - LOOP_END,
  sizeOverLifetime: kind === 'open' ? [[0, 0], [0.6, 1.15], [1, 1]] : [[0, 1], [0.3, 1.08], [1, 0]],
});

const LAYERS: Emitter[] = [
  steady('rim_back', 2.05, 'ring_hard', 0),
  steady('hole', 1.62, 'disc', 1),
  steady('rim', 1.9, 'ring_hard', 2),
  steady('rim_hi', 1.72, 'ring_hard', 3),
];

const emitters: Emitter[] = [
  ...LAYERS.map((e) => once(e, 'open')),
  ...LAYERS,
  {
    // A lighter spot in the hole (holy: a bright centre; others: the faint far side).
    id: 'hole_in', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.12, speed: 0, size: 0.7, rate: 12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // The pull: hard rings slide from the rim into the centre and shrink away, one after another.
    id: 'pull', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.75, speed: 0, size: 1.5, rate: 2.67, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Crescents flicking around in the hole: short lives at random angles, so the swirl reads as spinning.
    id: 'flicks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: 0.25, speed: 0, size: [0.7, 1.2], rate: 16, bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.05], [1, 0.85]],
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Stars lifting off the rim and rising: dark stars (the outline colour) and light stars mixed.
    id: 'motes_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.7, 0.9], speed: [0.05, 0.15], size: [0.13, 0.17], rate: 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.85 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.7, 0.9], speed: [0.05, 0.15], size: [0.09, 0.12], rate: 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.85 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  ...LAYERS.map((e) => once(e, 'shut')),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: gradients(k, p) }]));
const BASE = ELEMENTS.arcane!.gradients;

export default defineEffect({
  id: 'portal/ground',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.6, 2.4], [1, 2]], range: 3 },
    { id: 'hum', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.25, 1.7], [0.5, 2.1], [0.75, 1.8], [1, 2]], range: 3 },
    { id: 'shut', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2], [1, 0]], range: 3 },
  ],
  rigView: 'elevated',
});
