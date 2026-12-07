// beam/pillar, toon, holy: a pillar of holy light slams down on the target. Anticipation: a thin guide ray drops onto
// the spot and a hard banded ring (dark outline, gold, pale) closes in on the ground. Impact: a white flash and a banded
// column (dark outline, darker gold sleeve, dark line, pale body, outlined white core: the core is the brightest value)
// pops up from the ground about 1.2x wide and settles; a hard banded ground ring spreads and is drawn back in; a crown of
// a few fat outlined flame tongues flares on its top and flickers on twos; halos rise up the column and short sparks
// kick out. Hold: halo pulses and light streaks keep rising beside the column. Dissipation: the tongues shrink away, then
// the column narrows to a line and retracts upward (its base lifts while its top holds) over three frames; no dissolve.
// Every emitter sits on the target, so the rig plays it centred on the ground. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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
/** sRGB hex blend: `t` of the way from a to b. */
const mix = (a: string, b: string, t: number): string =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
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
const CORE_POP: [number, number][] = [[0, 1.22], [0.11, 1.22], [0.19, 1], [1, 1]];
const cone = (radius: number, height: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height, segments: 32 });

const ring = (inner: number, outer: number) => ({ procedural: 'ring' as const, inner, outer, segments: 64 });

/** The column stands from the impact until just before frame 10 (effect time 1.52 s). */
const COLUMN_LIFE = 1.12;
/** The exit: a narrower copy of the column's bands, all HC tall, born as the column goes. Each band shrinks evenly to
 * EXIT_END of its size (narrower and shorter about its base) while it rises at the speed that keeps its top at HC: the
 * column narrows to a line and its base lifts away, retracting upward over frames 10-12. */
const EXIT_START = 0.07; // in the dissipation phase (1.45 s + 0.07 s)
const EXIT_LIFE = 0.44;
const EXIT_END = 0.1;
const EXIT_W = 0.72; // exit radii vs the column's

/** `flashMix`: how far the flash sleeve goes from the white stop to the pale one (the slate whites need all the way). */
const gradients = (p: Palette, flashMix: number): Record<string, Gradient> => ({
  // Hard rings: a dark outline under a gold band and a pale inner band, flat (no glow).
  telegraph_outline: bandsAt([[0, p[0], 0.9]]),
  telegraph: bands([[p[1], 1], [p[2], 1]]),
  telegraph_inner: bands([[p[2], 1], [p[3], 1]]),
  guide_line: bands([[p[0], 0.5], [p[0], 0.8], [p[0], 0.9]]),
  guide_ray: bands([[p[3], 0.2], [p[3], 0.6], [p[4], 1]]),
  flash: bands([['#ffffff', 1], [p[4], 0.6]]),
  // The column flashes white-hot on the hit, settles to its bands (the gold sleeve is a flat alpha band, so it and its
  // teeth stay gold on a light background), then each band dims a step (staying saturated)
  // before it goes out; the dark outlines hold full strength until their band is gone.
  // After the white flash the value climbs inward: ink outline, darker gold sleeve, ink line, pale gold body, ink line,
  // near-white core (the brightest band).
  outline: bandsAt([[0, p[0], 0.85]]),
  // the flash: a white-hot sleeve (part way to the pale band, so it still reads on a light background) round a white
  // body and core
  sleeve: bandsAt([[0, mix(p[4], p[3], flashMix), 1], [0.1, p[1], 1]]),
  inner: bandsAt([[0, p[0], 0.8]]),
  body: bandsAt([[0, p[4], 0.85], [0.1, p[3], 0.6]]),
  core_line: bandsAt([[0, p[0], 0.9]]),
  core: bandsAt([[0, '#ffffff', 1], [0.1, p[4], 1]]),
  exit_outline: bandsAt([[0, p[0], 0.9]]),
  exit_sleeve: bandsAt([[0, p[1], 1]]),
  exit_inner: bandsAt([[0, p[0], 0.85]]),
  exit_body: bandsAt([[0, p[3], 1]]),
  exit_core: bandsAt([[0, p[4], 1]]),
  ...Object.fromEntries(TONGUES.map((_, i) => [`tongue_at_${i}`, [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }]])),
  tongue_line: bandsAt([[0, p[0], 0.9], [1, p[0], 0.9]]),
  tongue: bandsAt([[0, p[4], 1], [0.1, p[2], 1]]),
  halo: bands([[p[4], 1], [p[3], 0.95], [p[2], 0.7]]),
  ground_ring_outline: bandsAt([[0, p[0], 0.9]]),
  ground_ring: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  ground_ring_inner: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]),
  sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
  halo_pulse: bands([[p[3], 0.9], [p[2], 0.75], [p[1], 0.5]]),
  rising: bands([[p[4], 1], [p[3], 1], [p[2], 1]]),
});

const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, size: 1, maxParticles: 2 } as const;
const still = { shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

/** One band of the column, one cone from the ground up (no seam). Only the outer bands carry the flickering crown; the
 * inner bands are solid and end below the crown's base, inside it. */
function band(id: string, radius: number, height: number, blend: 'alpha' | 'additive', intensity: number, order: number): Emitter {
  return {
    id, phase: 'impact', anchor: 'target', ...once, ...still, lifetime: COLUMN_LIFE, sizeOverLifetime: CORE_POP,
    render: { mode: 'mesh', mesh: cone(radius, height), texture: SOLID, blend, intensity, order },
  };
}
/** One band of the exit (see EXIT_LIFE): flat alpha, all HC tall, rising and shrinking together. */
function exitBand(id: string, radius: number, order: number): Emitter {
  return {
    id, phase: 'dissipation', anchor: 'target', ...once, ...still, bursts: [{ time: EXIT_START, count: 1 }],
    lifetime: EXIT_LIFE, velocity: [0, ((1 - EXIT_END) * HC) / EXIT_LIFE, 0], sizeOverLifetime: [[0, 1], [1, EXIT_END]],
    render: { mode: 'mesh', mesh: cone(radius * EXIT_W, HC), texture: SOLID, blend: 'alpha', intensity: 1, order },
  };
}
/** A flat ring on the ground, one band of a hard banded ring. */
function groundRing(id: string, phase: 'anticipation' | 'impact', inner: number, outer: number, lifetime: number, size: number, curve: [number, number][], order: number): Emitter {
  return {
    id, phase, anchor: 'target', ...once, ...still, lifetime, size, sizeOverLifetime: curve,
    render: { mode: 'mesh', mesh: ring(inner, outer), texture: SOLID, blend: 'alpha', intensity: 1, cull: 'none', order },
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
  ...([['telegraph_outline', 0.6, 0.8], ['telegraph', 0.62, 0.78], ['telegraph_inner', 0.66, 0.73]] as const).map(([id, i, o], k) =>
    groundRing(id, 'anticipation', i, o, 0.4, 1, [[0, 1], [1, 0.55]], -6 + k)),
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
  band('outline', 0.5, HC + 0.05, 'alpha', 1, -3),
  band('sleeve', 0.46, HC, 'alpha', 1, -2),
  band('inner', 0.31, H * 0.6, 'alpha', 1, -1),
  band('body', 0.28, H * 0.6, 'additive', 1, -1),
  band('core_line', 0.16, H * 0.56, 'alpha', 1, 0),
  band('core', 0.12, H * 0.56, 'additive', 1.2, 0),
  // Dissipation: the column narrows to a line and retracts upward.
  exitBand('exit_outline', 0.5, -3),
  exitBand('exit_sleeve', 0.44, -2),
  exitBand('exit_inner', 0.3, -1),
  exitBand('exit_body', 0.26, -1),
  exitBand('exit_core', 0.13, 0),
  ...tongues,
  {
    // Halos rise up the column and shrink.
    id: 'halo', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.45, 0.55], speed: 0, size: [1.5, 1.7], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  // A hard banded ground ring spreads out from the column's foot, then is drawn back in under it.
  ...([['ground_ring_outline', 0.66, 1.0], ['ground_ring', 0.69, 0.97], ['ground_ring_inner', 0.75, 0.88]] as const).map(([id, i, o], k) =>
    groundRing(id, 'impact', i, o, 0.6, 1, [[0, 0.5], [0.3, 1], [0.6, 1.05], [1, 0.3]], -6 + k)),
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
    // drawn under the column, so only the streaks rising beside it show: none speckle its core
    lifetime: [0.35, 0.45], speed: 0, size: [0.06, 0.09], rate: 24, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'circle', radius: 0.75 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1, order: -4 },
  },
];

const looks = { holy: gradients(HOLY, 0.5), neutral: gradients(NEUTRAL, 1) };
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
  lights: [
    { id: 'pillar_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 3], [1, 2]], range: 1.6 },
    { id: 'hold_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2], [1, 1.5]], range: 1.6 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 1.5], [0.7, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.15, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: looks.holy[e.id]! })),
});
