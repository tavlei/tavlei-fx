// portal/vertical, toon: a standing gateway. Intro: the ring pops open with overshoot; loop: a dark inner disc, a ring in
// three hard bands (dark outline, saturated body, light inner edge), crescent swirl arcs and streaks that flow into the
// centre, pop-in stars on the rim; outro: the ring shrinks shut. Palette only changes per element (arcane, dark, holy,
// tech, void). Everything is alpha-blended hard masks with a dark outline so it reads on a light background; the only
// additive layer is a faint glow. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const PALETTES: Record<string, P> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
};

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
function assemble(layers: Layer[], def: string) {
  const grads = (p: P) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!) })) as Emitter[],
  };
}

const INTRO = 0.3;
const LOOP_END = 2.3;
const END = 2.8;
const D = 1.8; // ring diameter (m), centred on the portal point; stays above the ground plane

/** The ring stack and the inner disc for one phase: `s` is the size curve, `life` the particle life. */
function body(phase: 'intro' | 'loop' | 'outro', life: number, s: [number, number][]): Layer[] {
  const loop = phase === 'loop';
  const base = {
    phase, anchor: 'source' as const, loop, maxParticles: 4, lifetime: life, speed: 0, rate: loop ? 3 : 0,
    bursts: loop ? [{ time: 0, count: 1 }] : [{ time: 0, count: 1 }], shape: { type: 'point' as const }, space: 'local' as const,
    sizeOverLifetime: s,
  };
  const a = (id: string, size: number, tex: 'disc' | 'ring_hard', col: (p: P) => Gradient, sz?: [number, number][]): Layer => ({
    ...base, id: `${id}_${phase}`, size, col, ...(sz && phase === 'loop' ? { sizeOverLifetime: sz } : {}),
    render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1 },
  });
  return [
    a('inner', D * 0.98, 'disc', (p) => bandsAt([[0, p[0], 0.92]])),
    a('inner_mid', D * 0.8, 'disc', (p) => bandsAt([[0, p[1], 0.75]]), [[0, 0.88], [0.5, 1], [1, 0.88]]),
    a('rim_dark', D * 1.07, 'ring_hard', (p) => bandsAt([[0, p[0], 1]])),
    a('rim_body', D, 'ring_hard', (p) => bandsAt([[0, p[1], 1]])),
    a('rim_light', D * 0.945, 'ring_hard', (p) => bandsAt([[0, p[2], 1]])),
    a('core', D * 0.34, 'disc', (p) => bandsAt([[0, p[3], 1]]), [[0, 0.8], [0.5, 1.2], [1, 0.8]]),
    a('core_hot', D * 0.2, 'disc', (p) => bandsAt([[0, p[4], 1]]), [[0, 0.7], [0.5, 1.3], [1, 0.7]]),
  ];
}

const layers: Layer[] = [
  ...body('intro', 0.34, [[0, 0.2], [0.55, 1.2], [1, 1]]),
  ...body('loop', 0.5, [[0, 1], [1, 1]]),
  ...body('outro', 0.5, [[0, 1], [0.35, 1.08], [1, 0.1]]),
  {
    // Swirl arcs: fat crescents that spawn around the rim, shrink as they sink into the centre.
    id: 'swirl', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.45, 0.55], speed: -0.8, size: [0.4, 0.5], rate: 6, bursts: [{ time: 0, count: 2 }],
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 1.5, octaves: 1 },
    shape: { type: 'circle', radius: 0.8 }, space: 'local', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.55, 0.9], [1, 0.1]],
    col: (p) => bandsAt([[0, p[2], 0.95], [0.5, p[2], 0.9], [0.8, p[1], 0.8]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Streaks pulled into the centre.
    id: 'streaks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: -1.0, size: [0.22, 0.3], rate: 6, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'sphere', radius: 0.9 }, space: 'local',
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.1]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Stars that pop in on the rim and blink out.
    id: 'stars', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.35, 0.45], speed: 0, size: [0.2, 0.32], rate: 6, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'sphere', radius: 1.08 }, space: 'local', rotation: [-12, 12],
    sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.45, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Opening burst: a thick ring that snaps outward from the gate.
    id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: D, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    sizeOverLifetime: [[0, 0.8], [0.5, 1.3], [1, 1.45]],
    col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 0.85], [0.75, p[2], 0.5]]),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Closing puffs: the last swirl leaves as three flat lobed puffs.
    id: 'close_puffs', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.4, 0.5], speed: [0.3, 0.7], size: [0.4, 0.55], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'local', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.2]],
    col: (p) => bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.7]]),
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'portal/vertical',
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
  ...assemble(layers, 'arcane'),
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.4, 3], [1, 2]], range: 4 },
    { id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.5, 2.3], [1, 2]], range: 4 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2], [1, 0]], range: 3 },
  ],
});
