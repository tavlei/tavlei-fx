// portal/rift, toon (arcane, dark, holy, tech, void; idle): a tear standing up from the placement point. A tall
// rounded slit in flat bands (dark outline, saturated edge, light inner edge, and the way through: dark for most
// elements, light for holy) opens from a thin line with a sideways scale pop (intro), holds as a seamless loop, and
// pinches shut back to a line (outro). While open, specks rise through it, motes are pulled in from around it, and
// short sparks run up its edge. Every loop layer is a steady stream of short lives with a constant look, so the loop
// has no seam. The slit is a disc sprite stretched along a tiny downward drift (length = size + speed x stretch), so
// it stands upright on the point and is the same in every engine. Alpha-blended flat bands with a dark outline
// throughout, so it reads on dark and light backgrounds. One look, recoloured per element. Numbers are art, tuned by
// eye on the factory renders; none is a target.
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
const inside = (el: string, p: Palette): string => (el === 'holy' ? p[3] : p[0]);
/** Edge and inner edge; holy steps one stop darker (amber, gold) so its light inside keeps a rim on light backgrounds. */
const outerEdge = (el: string, p: Palette): string => (el === 'holy' ? p[1] : p[2]);
const innerEdge = (el: string, p: Palette): string => (el === 'holy' ? p[2] : p[3]);
const specks = (el: string, p: Palette): string => (el === 'holy' ? p[1] : p[4]);

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.35;
const LOOP_END = 3.35;
const END = 3.7;

const SLIT_IDS = ['outline', 'edge', 'edge_hi', 'hole'] as const;

const gradients = (el: string, p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    outline: bandsAt([[0, p[0], 1]]),
    edge: bandsAt([[0, outerEdge(el, p), 1]]),
    edge_hi: bandsAt([[0, innerEdge(el, p), 1]]),
    hole: bandsAt([[0, inside(el, p), 1]]),
    specks: bandsAt([[0, specks(el, p), 1], [0.6, p[3], 1]]),
    pull_back: bandsAt([[0, p[0], 1]]),
    pull: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    crackle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
  for (const id of SLIT_IDS) {
    g[`${id}_open`] = g[id]!;
    g[`${id}_shut`] = g[id]!;
  }
  return g;
};

/** Slit length added to the sprite size: drift speed x stretch (m). A stretched sprite reaches back from its
 * particle, against the drift, so with a tiny downward drift the slit stands up from the placement point. */
const DRIFT = 0.01;
const STRETCH = 110;
/** Middle of the slit above the point (m): half of size + DRIFT x STRETCH for the outline band. */
const MID = 0.85;

/** One band of the slit: renewed steadily with a constant look; short lives, so the outro copy takes over cleanly. */
const slit = (id: string, size: number, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: 0.12, speed: 0, size, rate: 12, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', velocity: [0, -DRIFT, 0], colorOverLifetime: [],
  render: { mode: 'stretched', stretch: STRETCH, texture: 'disc', blend: 'alpha', intensity: 1, order },
});
/** The same band opening from a thin line with a sideways overshoot, or pinching shut to a line. */
const once = (e: Emitter, kind: 'open' | 'shut'): Emitter => ({
  ...e, id: `${e.id}_${kind}`, phase: kind === 'open' ? 'intro' : 'outro', loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: kind === 'open' ? INTRO + 0.02 : END - LOOP_END,
  sizeOverLifetime: kind === 'open' ? [[0, 0.05], [0.6, 1.25], [1, 1]] : [[0, 1], [0.3, 1.12], [1, 0.02]],
});

const SLIT: Emitter[] = [slit('outline', 0.62, 0), slit('edge', 0.54, 1), slit('edge_hi', 0.44, 2), slit('hole', 0.34, 3)];

/** Motes pulled in toward the middle of the slit: spawned around the point, moving inward and drifting up by MID
 * over their life, so they converge on the slit's middle. */
const PULL_LIFE = 0.6;
const pull = (id: string, size: Emitter['size'], order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
  lifetime: PULL_LIFE, speed: -1.25, size, rate: 10, bursts: [{ time: 0, count: 3 }],
  shape: { type: 'sphere', radius: 1.0 }, space: 'local', velocity: [0, MID / PULL_LIFE, 0], rotation: [0, 360],
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0], [0.15, 1.1], [0.3, 1], [0.75, 0.8], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  ...SLIT.map((e) => once(e, 'open')),
  pull('pull_back', [0.11, 0.14], 4),
  pull('pull', [0.08, 0.1], 5),
  ...SLIT,
  {
    // Specks rising slowly through the slit (the far side): small hard stars that pop in and out.
    id: 'specks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [1.1, 1.3], speed: [0.02, 0.06], size: [0.05, 0.08], rate: 11, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'local', velocity: [0, 1.35, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.12, 1.1], [0.25, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Crackle: short sparks running up and out along the edge.
    id: 'crackle', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [0.18, 0.24], speed: [0.9, 1.3], size: [0.05, 0.07], rate: 14, bursts: [],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local', velocity: [0, 3.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  },
  ...SLIT.map((e) => once(e, 'shut')),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: gradients(k, p) }]));
const BASE = ELEMENTS.arcane!.gradients;

export default defineEffect({
  id: 'portal/rift',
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
});
