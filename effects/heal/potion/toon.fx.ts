// heal/potion, toon (nature, water; defensive tier): the drink pop of a healing potion on a unit. Anticipation: a
// small lobed cork pop at the chest (a light puff over a darker backing). Impact: a soft glow swells round the body, a
// flat ring rings out on the ground and a second ring lifts from the waist. Hold: bubbles (rings with a darker rim)
// wobble up round the body and pop, four-point sparkles twinkle up, the element's flavour rises (nature leaves and
// spores, water droplets and ground ripples). Dissipation: the last bubbles pop, the glow fades. Medium size, low
// saturation (light bands of the ramp, the dark band only on rims), a soft glow for the blurry silhouette of the
// defensive tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'nature' | 'water';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent' | 'puff';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const FLATR = (texture: Tex, order?: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

const DUR = 1.6;
const POP_T = 0.12;
const CHEST = 1.3;
const CL = 0.04; // carrier life (two steps)

/** An invisible carrier that rises to `at` and fires `subs` there, once per burst time (phase-relative). */
const carrier = (id: string, phase: Emitter['phase'], times: number[], at: [number, number], subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, maxParticles: 3, bursts: times.map((time) => ({ time, count: 1 })),
  velocity: carry([at[0], at[1], 0], CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: R('disc'),
});

/** A bubble: swells in, wobbles up, pops (a quick swell then gone). */
const BUBBLE: [number, number][] = [[0, 0.2], [0.15, 1], [0.8, 1.05], [0.9, 1.35], [1, 0]];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const ol = p[1];
  const HOLD_TIMES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
  return [
    // ---- The soft glow round the body (the one blurry layer).
    carrier('glow_seed', 'impact', [0], [0, 1.0], ['glow']),
    em({
      id: 'glow', sub: true, lifetime: DUR - POP_T - 0.04, size: 2.6, colorOverLifetime: [
        { t: 0, color: p[3], a: 0 }, { t: 0.15, color: p[3], a: 0.09 }, { t: 0.6, color: p[3], a: 0.06 }, { t: 1, color: p[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.5], [0.15, 1.08], [0.3, 1], [1, 0.85]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -2 },
    }),
    // ---- Ground ring and waist ring.
    ...([['ground_back', 2.7, bandsAt([[0, ol, 1], [0.5, ol, 0.75], [0.8, ol, 0.25]])], ['ground', 2.55, bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[2], 0.7], [0.8, p[2], 0.35]])]] as const).map(
      ([id, size, c]) => em({
        id, phase: 'impact', lifetime: 0.6, size, colorOverLifetime: c, sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1]],
        render: FLATR('ring_hard', -1),
      })),
    carrier('waist_seed', 'impact', [0.02], [0, 0.7], ['waist_back', 'waist']),
    ...([['waist_back', 1.75, bandsAt([[0, ol, 1], [0.6, ol, 0.5]]), 1], ['waist', 1.62, bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[2], 0.7]]), 2]] as const).map(
      ([id, size, c, order]) => em({
        id, sub: true, lifetime: 0.6, size, velocity: [0, 1.3, 0], colorOverLifetime: c,
        sizeOverLifetime: [[0, 0.3], [0.15, 1.12], [0.3, 1], [0.75, 0.85], [1, 0]], render: FLATR('ring_hard', order),
      })),
    // ---- Anticipation: the cork pop at the chest.
    carrier('pop_seed', 'anticipation', [0.0], [0.05, CHEST], ['pop_back', 'pop']),
    ...([['pop_back', 0.95, bandsAt([[0, p[2], 1], [0.5, ol, 0.8]]), 7], ['pop', 0.72, bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), 8]] as const).map(
      ([id, size, c, order]) => em({
        id, sub: true, lifetime: 0.2, size, rotation: 25, colorOverLifetime: c,
        sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.9], [1, 0]], render: R('puff', order),
      })),
    // Impact: sparkles burst out of the pop.
    carrier('burst_seed', 'impact', [0], [0.05, CHEST], ['burst_star']),
    em({
      id: 'burst_star', sub: true, maxParticles: 10, lifetime: [0.35, 0.45], size: [0.26, 0.32], speed: [2.0, 2.6], rotation: 45,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 0.8], [1, 0]], render: R('star', 8),
    }),
    // ---- Hold: bubbles and sparkles rise round the body, with the flavour.
    carrier('rise_seed', 'hold', HOLD_TIMES, [0, 0.35], ['wisp', 'bubble', 'sparkle', 'nature_leaf', 'nature_spore', 'water_drop']),
    // Soft lobed wisps rise up the body: light, half-transparent, the body of the heal.
    em({
      id: 'wisp', sub: true, maxParticles: 16, lifetime: [0.55, 0.7], size: [0.45, 0.6], speed: [0.1, 0.2], rotation: [0, 360],
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.45 }, velocity: [0, 1.2, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0.5], [0.5, p[2], 0.3], [0.8, p[2], 0.15]]),
      sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.4]], render: R('puff', 5),
    }),
    em({
      id: 'bubble', sub: true, maxParticles: 30, lifetime: [0.55, 0.75], size: [0.24, 0.36], speed: [0.1, 0.3],
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.75 }, velocity: [0, 1.5, 0],
      noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]), sizeOverLifetime: BUBBLE, render: R('ring_hard', 6),
    }),
    em({
      id: 'sparkle', sub: true, maxParticles: 16, lifetime: [0.45, 0.6], size: [0.28, 0.36], speed: [0.1, 0.3], rotation: 45,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.8 }, velocity: [0, 1.3, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0], [0.2, 1.15], [0.4, 0.65], [0.6, 1.0], [1, 0]], render: R('star', 8),
    }),
    em({
      id: 'nature_leaf', sub: true, maxParticles: 12, lifetime: [0.6, 0.8], size: [0.2, 0.26], speed: [0.2, 0.5], rotation: [0, 360],
      bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.7 }, velocity: [0.25, 1.2, 0],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.75, 0.9], [1, 0]], render: R('crescent', 7),
    }),
    em({
      id: 'nature_spore', sub: true, maxParticles: 20, lifetime: [0.6, 0.8], size: [0.08, 0.11], speed: [0.2, 0.4],
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.8 }, velocity: [0, 0.9, 0],
      noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.8, 0.9], [1, 0]], render: R('disc', 7),
    }),
    em({
      id: 'water_drop', sub: true, maxParticles: 16, lifetime: [0.5, 0.65], size: [0.12, 0.16], speed: [0.2, 0.4],
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.7 }, velocity: [0, 1.6, 0],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.8, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
    }),
    em({
      id: 'water_ripple', phase: 'hold', maxParticles: 4, lifetime: 0.55, size: 2.2,
      bursts: [{ time: 0, count: 1 }, { time: 0.28, count: 1 }, { time: 0.56, count: 1 }],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[3], 1], [0.45, p[2], 0.75], [0.75, p[2], 0.4]])),
      sizeOverLifetime: [[0, 0.3], [1, 1]], render: FLATR('ring_hard', -1),
    }),
  ];
};

const ELS: El[] = ['nature', 'water'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'heal/potion',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP_T },
    { name: 'impact', start: POP_T, end: POP_T + 0.18 },
    { name: 'hold', start: POP_T + 0.18, end: 1.05 },
    { name: 'dissipation', start: 1.05, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('nature'),
  rigView: 'elevated',
});
