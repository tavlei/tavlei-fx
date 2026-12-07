// beam/pillar, toon, holy: a pillar of holy light slams down on the target. Anticipation: a thin guide ray drops onto
// the spot and a ring closes in on the ground. Impact: a white flash and a banded column (dark outline, gold sleeve,
// dark line, pale body, outlined white core) pops up from the ground about 1.2x wide and settles; a crown of a few fat
// outlined flame tongues flares on its top and flickers on twos; halos rise up the column and short sparks kick out.
// Hold: halo pulses and light streaks keep rising. Dissipation: the tongues shrink away, the outer bands sink and thin in
// hard steps over three frames, then the core breaks up, its dark outline kept to the end. Every emitter sits on the target, so the rig plays it centred on the ground. Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: a cool slate ramp (a pure grey reads as colourless), same value order. */
const NEUTRAL: Palette = ['#1a2230', '#4a5b74', '#8ea4c2', '#cddaea', '#f6f9fd'];

/** Hard steps at given times: each band holds its colour until the next key. */
function bandsAt(keys: [t: number, color: string, a: number][]): Gradient {
  return keys.flatMap(([t, color, a], i) => {
    const end = i + 1 < keys.length ? keys[i + 1]![0] - 1e-4 : 1;
    return [{ t, color, a }, { t: Math.round(end * 1e4) / 1e4, color, a }];
  });
}
/** Equal-width hard steps. */
const bands = (stops: [color: string, a: number][]): Gradient =>
  bandsAt(stops.map(([c, a], i) => [Math.round((i / stops.length) * 1e4) / 1e4, c, a]));

/** Column height (m) from the ground: the teeth stay clear of the frame top. */
const H = 2.72;
/** Height (m) of the outer sleeve's flat top, where the crown of tongues sits. */
const HC = 2.0;
/** Flat white strip (tools/textures/pillar_band.py). */
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
/** Impact pop: the column stands about 1.2x wide (and tall) for the first frames, then settles. */
const POP: [number, number][] = [[0, 1.22], [0.12, 1.22], [0.2, 1]];
/** Outer bands leave in hard steps over three frames (the column sinks and thins), ahead of the core. */
const STEP_OUT: [number, number][] = [...POP, [0.76, 1], [0.7601, 0.8], [0.87, 0.8], [0.8701, 0.55], [1, 0.55]];
const CORE_POP: [number, number][] = [[0, 1.22], [0.11, 1.22], [0.19, 1], [1, 1]];
const cone = (radius: number, height: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height, segments: 32 });

/** The core and its outline break up together (same noise, same threshold), so the outline keeps hugging the core. */
const breakup: MaterialStack = {
  nodes: [
    { node: 'noise', scale: 1, scroll: [0, 0.9], octaves: 2, seed: 9 },
    { node: 'dissolve', from: 0, to: 0.5, edge: 0, edgeColor: '#000000' },
  ],
};
const materials: Record<string, MaterialStack> = { core: breakup };

const gradients = (p: Palette): Record<string, Gradient> => ({
  telegraph: bands([[p[2], 0.35], [p[3], 0.7], [p[4], 0.95]]),
  guide_line: bands([[p[0], 0.5], [p[0], 0.8], [p[0], 0.9]]),
  guide_ray: bands([[p[3], 0.2], [p[3], 0.6], [p[4], 1]]),
  flash: bands([['#ffffff', 1], [p[4], 0.6]]),
  // The column flashes white-hot on the hit, settles to its bands (the gold sleeve is a flat alpha band, so it and its
  // teeth stay gold on a light background), then each band dims a step (staying saturated)
  // before it goes out; the dark outlines hold full strength until their band is gone.
  outline: bandsAt([[0, p[0], 0.85], [0.87, p[0], 0.8]]),
  sleeve: bandsAt([[0, p[4], 0.95], [0.08, p[2], 1], [0.87, p[2], 0.85]]),
  inner: bandsAt([[0, p[0], 0.8], [0.87, p[0], 0.8]]),
  body: bandsAt([[0, p[4], 0.85], [0.08, p[3], 0.6], [0.87, p[2], 0.8]]),
  core_line: bandsAt([[0, p[0], 0.9], [0.88, p[0], 0.85]]),
  core: bandsAt([[0, '#ffffff', 1], [0.1, p[4], 1], [0.88, p[3], 0.85]]),
  ...Object.fromEntries(TONGUES.map((_, i) => [`tongue_at_${i}`, [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }]])),
  tongue_line: bandsAt([[0, p[0], 0.9], [1, p[0], 0.9]]),
  tongue: bandsAt([[0, p[4], 1], [0.1, p[2], 1]]),
  halo: bands([[p[4], 1], [p[3], 0.95], [p[2], 0.7]]),
  ground_ring: bands([[p[3], 0.8], [p[2], 0.55], [p[2], 0.3], [p[1], 0.15]]),
  sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
  halo_pulse: bands([[p[3], 0.9], [p[2], 0.75], [p[1], 0.5]]),
  rising: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
});

const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, size: 1, maxParticles: 2 } as const;
const still = { shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

/** One band of the column, one cone from the ground up (no seam). Only the outer bands carry the flickering crown; the
 * inner bands are solid and end below the crown's base, inside it. `out`: the stepped exit of the outer bands. */
function band(id: string, radius: number, height: number, lifetime: number, blend: 'alpha' | 'additive', intensity: number, order: number, material?: string, out?: boolean): Emitter {
  return {
    id, phase: 'impact', anchor: 'target', ...once, ...still, lifetime,
    sizeOverLifetime: out ? STEP_OUT : CORE_POP,
    render: { mode: 'mesh', mesh: cone(radius, height), texture: SOLID, blend, intensity, order, ...(material ? { material } : {}) },
  };
}

/** The crown: five fat pointed tongues across the front of the sleeve's rim, [x (m), how deep the base sinks into the
 * sleeve (m), flicker phase (0 or 1)]; they overlap into one flame silhouette with five tips. All tongues share two
 * emitters (outline, body; a draw call each), so their height comes from how deep they sit. */
const TONGUES: [number, number, number][] = [[0, 0, 0], [-0.16, 0.13, 1], [0.16, 0.11, 1], [-0.3, 0.3, 0], [0.3, 0.33, 0]];
const RIM = 0.32;
const TONGUE_H = 0.76;
const TONGUE_R = 0.16;
const TONGUE_START = 0.08; // in the hold phase: the carriers fire once the column has settled
const TONGUE_LIFE = 0.74; // the tongues are gone as the outer bands take their first step down
/** Grow in over two steps, flicker on twos (1/12 s) between two heights, then shrink away over the last frames. A
 * tongue born 1/12 s later flickers in the other phase. */
function tongueSize(): [number, number][] {
  const c: [number, number][] = [[0, 0.3], [0.08, 1.12]];
  const step = 1 / 12 / TONGUE_LIFE;
  let t = 0.14;
  let k = 0;
  while (t + step < 0.6) {
    const v = k % 2 === 0 ? 1 : 0.84;
    c.push([Math.round(t * 1e4) / 1e4, v], [Math.round((t + step - 1e-3) * 1e4) / 1e4, v]);
    t += step;
    k++;
  }
  c.push([0.61, 1], [1, 0]);
  return c;
}
const tongueLayer = (id: string, rb: number, ht: number, order: number): Emitter => ({
  id, sub: true, anchor: 'target', ...once, ...still, space: 'world', lifetime: TONGUE_LIFE, maxParticles: 8,
  sizeOverLifetime: tongueSize(),
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: rb, radiusTop: 0, height: ht, segments: 16 }, texture: SOLID, blend: 'alpha', intensity: 1, order },
});
const tongues: Emitter[] = [
  ...TONGUES.map(([x, sink, ph], i): Emitter => {
    const at: [number, number, number] = [x, HC - 0.06 - sink, Math.sqrt(RIM * RIM - x * x)];
    return {
      id: `tongue_at_${i}`, phase: 'hold', anchor: 'target', ...once, ...still, space: 'world', lifetime: 0.05, size: 0.01,
      bursts: [{ time: TONGUE_START + ph / 12, count: 1 }], velocity: carry(at, 0.05),
      subEmitters: [{ trigger: 'death', emitter: 'tongue_line' }, { trigger: 'death', emitter: 'tongue' }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    };
  }),
  tongueLayer('tongue_line', TONGUE_R + 0.045, TONGUE_H + 0.1, -3),
  tongueLayer('tongue', TONGUE_R, TONGUE_H, -2),
];

const emitters: Emitter[] = [
  // Anticipation: a ring closes in on the ground spot and a thin, dark-lined guide ray drops onto it.
  {
    id: 'telegraph', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4, size: 1.6,
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'guide_line', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.06, H), texture: SOLID, blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'guide_ray', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.035, H), texture: SOLID, blend: 'additive', intensity: 2.2 },
  },
  // Impact: a white flash and the banded column; the bands go out from the outside in.
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, ...still, lifetime: 0.14, size: 2,
    sizeOverLifetime: [[0, 0.5], [0.35, 1.05], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 1.8, order: 3 },
  },
  band('outline', 0.5, HC + 0.05, 1.45, 'alpha', 1, -3, undefined, true),
  band('sleeve', 0.46, HC, 1.45, 'alpha', 1, -2, undefined, true),
  band('inner', 0.31, H * 0.6, 1.45, 'alpha', 1, -1, undefined, true),
  band('body', 0.28, H * 0.6, 1.45, 'additive', 1, -1, undefined, true),
  band('core_line', 0.16, H * 0.56, 1.55, 'alpha', 1, 0, 'core'),
  band('core', 0.12, H * 0.56, 1.55, 'additive', 1.2, 0, 'core'),
  ...tongues,
  {
    // Halos rise up the column and shrink.
    id: 'halo', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.45, 0.55], speed: 0, size: [1.5, 1.7], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'ground_ring', phase: 'impact', anchor: 'target', ...once, ...still, lifetime: 0.6, size: 2,
    sizeOverLifetime: [[0, 0.45], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 32,
    lifetime: [0.3, 0.45], speed: [1.4, 2.4], size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 22 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.8, 0],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    gravity: 6,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'additive', intensity: 1.6, order: 2 },
  },
  // Hold: halo pulses and light streaks keep rising along the column.
  {
    id: 'halo_pulse', phase: 'hold', anchor: 'target', loop: true, maxParticles: 6,
    lifetime: 0.5, speed: 0, size: 1.3, rate: 4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3, 0],
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'rising', phase: 'hold', anchor: 'target', loop: true, maxParticles: 40,
    lifetime: [0.5, 0.75], speed: 0, size: [0.06, 0.09], rate: 36, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: 0.34 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'additive', intensity: 1.5, order: 1 },
  },
];

const looks = { holy: gradients(HOLY), neutral: gradients(NEUTRAL) };
export default defineEffect({
  id: 'beam/pillar',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(looks).map(([k, g]) => [k, { gradients: g }])),
  materials,
  lights: [
    { id: 'pillar_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 3], [1, 2]], range: 1.6 },
    { id: 'hold_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2], [1, 1.5]], range: 1.6 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 1.5], [0.7, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.15, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: looks.holy[e.id]! })),
});
