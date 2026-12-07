// environment_loop/cauldron, toon (poison, water; idle): a small iron pot hanging at the placement point, full of a
// bubbling brew. The pot is a dark round belly with a darker outline and a lighter iron lip; the brew is two flat discs
// (deep rim, mid heart). Bubbles swell out of the surface with a white rim, grow a beat past their size and pop: a hard
// ring flicks out on the surface and two or three droplets spit up and fall back. A thin coloured steam of flat lobed
// puffs (shade behind, pale front) rises and shrinks away; a low glow and a small light tint the things around it.
// Intro: the brew heaves (scale pop) and a few bubbles pop at once; outro: the bubbling stops with a last pop and a
// sigh of steam, the pot stays. Every loop layer is a steady stream or one particle per loop cycle, so the loop has no
// seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'poison' | 'water', Palette> = {
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
/** Iron of the pot: outline, belly, lip. Element-neutral. */
const IRON = ['#141218', '#3a3542', '#6e6678'] as const;

/** Idle tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const LOOP_END = 3.3;
const END = 4;
const PERIOD = LOOP_END - INTRO;
const OUTRO = END - LOOP_END;

/** Plain white, full alpha: the pot's colour comes from its gradient. */
const SOLID = { file: 'textures/toon/solid.png' } as const;

/** Pot belly radius (m); the brew surface sits at the placement point, the belly hangs below it. */
const R = 0.36;
/** The brew surface: bubbles spawn over this disc (radius), clear of the lip. */
const SURFACE = { type: 'cone', angle: 0, radius: 0.2 } as const;

const gradientsFor = (p: Palette): Record<string, Gradient> => {
  const steamShade = mute(p[2], 0.45);
  const steamHi = mute(p[3], 0.4);
  const g: Record<string, Gradient> = {
    glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.3, color: p[2], a: 0.05 }, { t: 0.7, color: p[2], a: 0.05 }, { t: 1, color: p[2], a: 0 }],
    pot_line: bandsAt([[0, IRON[0], 1]]),
    pot: bandsAt([[0, IRON[1], 1]]),
    lip: bandsAt([[0, IRON[2], 1]]),
    brew: bandsAt([[0, mute(p[1], 0.2), 1]]),
    brew_hi: bandsAt([[0, mute(p[2], 0.2), 1]]),
    heave: bandsAt([[0, mute(p[3], 0.2), 1], [0.35, mute(p[2], 0.2), 1]]),
    bubble: bandsAt([[0, mute(p[2], 0.15), 1]]),
    bubble_rim: bandsAt([[0, p[4], 1]]),
    pop: bandsAt([[0, p[4], 1], [0.5, mute(p[3], 0.2), 1]]),
    drop: bandsAt([[0, p[4], 1], [0.45, mute(p[3], 0.2), 1]]),
    shade: bandsAt([[0, steamShade, 0.9], [0.7, steamShade, 0.6]]),
    steam: bandsAt([[0, steamHi, 0.95], [0.7, steamHi, 0.7]]),
  };
  return g;
};

/** A static part that holds for a whole loop cycle (one particle per cycle) and, from the last cycle, the outro. */
const still = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'render'>): Emitter[] => [
  {
    id: `${id}_in`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: INTRO + 0.02, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  },
  {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: PERIOD + OUTRO, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  },
];

/** The pot hangs from the surface: a dome turned upside down. */
const belly = (radius: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'dome' as const, radius, segments: 40 }, texture: SOLID, blend: 'alpha' as const, intensity: 1, order,
});
const FLIP: Emitter['rotation3d'] = [[180, 180], [0, 0], [0, 0]];

/** A bubble: swells out of the brew, grows a beat past its size and pops (death: ring + droplets). Size and lifetime
 * are fixed so its white rim (a birth sub emitter) matches it exactly. */
const BUBBLE_SIZE: [number, number][] = [[0, 0.15], [0.2, 0.7], [0.75, 0.95], [0.88, 1.2], [1, 1.25]];
const bubbles = (id: string, size: number, life: number, rate: number, phase: Emitter['phase'], bursts: Emitter['bursts']): Emitter[] => [
  {
    id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 12,
    lifetime: life, speed: 0, size, rate, bursts, shape: SURFACE, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: BUBBLE_SIZE,
    subEmitters: [{ trigger: 'birth', emitter: `${id}_rim` }, { trigger: 'death', emitter: 'pop' }, { trigger: 'death', emitter: 'drop' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: `${id}_rim`, sub: true, anchor: 'source', loop: false, maxParticles: 12,
    lifetime: life, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: BUBBLE_SIZE,
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
];

/** Steam: flat lobed puffs pop out of the brew small, swell as they rise and shrink away on top. */
const PUFF_SIZE: [number, number][] = [[0, 0.2], [0.15, 0.75], [0.6, 1.05], [0.85, 1.1], [1, 0.25]];
const puffs = (id: string, phase: Emitter['phase'], o: Partial<Emitter>): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 12,
  lifetime: [1.2, 1.4], speed: 0, size: [0.2, 0.26], rate: 0, bursts: [],
  shape: { type: 'cone', angle: 0, radius: 0.12 }, space: 'world', velocity: [0, 0.6, 0], rotation: [0, 360],
  noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF_SIZE,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 },
  ...o,
});

const emitters: Emitter[] = [
  {
    // Low glow over the brew: the only soft layer, low alpha.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: 0.6, speed: 0, size: [0.9, 0.95], rate: 6, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -6 },
  },
  // The pot: a darker outline belly behind, the iron belly over it, the brew, then the lip ring over the brew's edge.
  ...still('pot_line', { size: 1, rotation3d: FLIP, render: belly(R + 0.035, -5) }),
  ...still('pot', { size: 1, rotation3d: FLIP, render: belly(R, -4) }),
  ...still('brew', { size: R * 2 * 0.96, render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 } }),
  {
    // The brew's lighter heart breathes slowly (renewed steadily, so it never blinks).
    id: 'brew_hi', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.75, speed: 0, size: R * 2 * 0.62, rate: 4, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.92], [0.5, 1.04], [1, 0.92]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Going out: the heart holds through the outro and cools to the rim band.
    id: 'brew_hi_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: OUTRO + 0.02, speed: 0, size: R * 2 * 0.62, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  },
  ...still('lip', { size: R * 2 * 1.2, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 } }),
  {
    // Intro: the brew heaves up with a scale pop, light band first.
    id: 'heave', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: INTRO + 0.25, speed: 0, size: R * 2 * 0.7, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.45, 0.92], [1, 0.88]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  },
  // Bubbles: small quick ones and a few big slow ones.
  ...bubbles('bubble', 0.1, 0.42, 5, 'loop', [{ time: 0, count: 1 }]),
  ...bubbles('bubble_big', 0.16, 0.6, 2, 'loop', [{ time: 0.2, count: 1 }]),
  // Intro: a few bubbles pop at once as the brew catches.
  ...bubbles('bubble_first', 0.13, 0.28, 0, 'intro', [{ time: 0, count: 3 }]).map((e) => ({ ...e, maxParticles: 4 })),
  // Outro: a last big bubble.
  ...bubbles('bubble_last', 0.17, 0.5, 0, 'outro', [{ time: 0.05, count: 1 }]).map((e) => ({ ...e, maxParticles: 2 })),
  {
    // The pop: a hard ring flicks out on the brew.
    id: 'pop', sub: true, anchor: 'source', loop: false, maxParticles: 16,
    lifetime: 0.2, speed: 0, size: 0.2, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    // Droplets: two or three spit up from each pop and fall back into the brew.
    id: 'drop', sub: true, anchor: 'source', loop: false, maxParticles: 40,
    lifetime: [0.3, 0.38], speed: [0.35, 0.6], size: [0.035, 0.05], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'cone', angle: 35, radius: 0.01 }, space: 'world', velocity: [0, 1.3, 0], gravity: 8,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  // Thin coloured steam: shade lobes behind, pale lobes in front.
  puffs('shade', 'loop', { rate: 1.8, size: [0.2, 0.25], bursts: [{ time: 0, count: 1 }] }),
  puffs('steam', 'loop', { rate: 2.2, size: [0.15, 0.2], velocity: [0, 0.65, 0], bursts: [{ time: 0, count: 1 }] }),
  puffs('steam_last', 'outro', { lifetime: [0.6, 0.7], size: [0.2, 0.24], bursts: [{ time: 0.1, count: 2 }] }),
];

const GRADIENT_OF: Record<string, string> = {
  pot_line_in: 'pot_line', pot_in: 'pot', brew_in: 'brew', lip_in: 'lip',
  bubble_big: 'bubble', bubble_first: 'bubble', bubble_last: 'bubble',
  bubble_big_rim: 'bubble_rim', bubble_first_rim: 'bubble_rim', bubble_last_rim: 'bubble_rim',
  steam_last: 'steam', brew_hi_out: 'brew_hi',
};
const elementGradients = (p: Palette): Record<string, Gradient> => {
  const g = gradientsFor(p);
  return Object.fromEntries(emitters.map((e) => [e.id, g[GRADIENT_OF[e.id] ?? e.id]!]));
};
const ELEMENTS = { poison: elementGradients(RAMPS.poison), water: elementGradients(RAMPS.water) };

/** Light: a slow, uneven bubbling glow; same value at both ends of the loop, so it has no seam. */
const glimmer: [number, number][] = [
  [0, 0.9], [0.12, 0.75], [0.25, 0.95], [0.38, 0.8], [0.5, 0.92], [0.63, 0.74], [0.76, 0.96], [0.88, 0.8], [1, 0.9],
];

export default defineEffect({
  id: 'environment_loop/cauldron',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.poison[e.id]! })),
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.4, 1.3], [1, 0.9]], range: 0.8 },
    { id: 'glimmer', anchor: 'source', phase: 'loop', color: 'element', intensity: glimmer, range: 0.8 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.9], [0.5, 0.4], [1, 0.15]], range: 0.8 },
  ],
  rigView: 'elevated',
});
