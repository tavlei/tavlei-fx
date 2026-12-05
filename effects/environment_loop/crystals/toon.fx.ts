// environment_loop/crystals, toon: a placed cluster of magic crystals growing out of the ground. Five five-sided
// spikes (cone meshes, pivot at the root) fan up from one point: three tall ones in the middle, two shorter ones splayed
// low, so the cluster sits on the ground without a rock. Each spike is flat bands: a mid-value edge shell in the
// element's low band (no near-black), the element's mid band, and (on the tall three) a light facet down its middle. Intro: the spikes pop
// up one after another with a scale overshoot. Loop: a shine runs across the cluster (each tall spike's facet flashes
// near-white in turn, twice per period), flat energy rings pulse out along the ground from the root, star glints wink
// on the spikes and small motes drift up; all looping layers repeat a whole number of times per period, so the loop
// has no seam. Outro: the spikes swell a hair and snap back into the ground. Idle tier. Arcane and ice. Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

// Short intro and outro, so the sampled frames show the grown cluster from the first frame to the last.
const INTRO = 0.2;
const LOOP_END = 4.2;
const END = 4.4;
/** Loop period 4.0 s. The loop spikes are re-born every SHINE seconds (twice per period) and live a hair longer, so
 * one always covers; the shine crosses the cluster once per life. */
const SHINE = 2;

/** A crystal spike: tilt `[x, y, z]` in degrees (z leans it sideways, x toward the camera), `h` its height, `r` its
 * root radius, `at` its intro delay; it grows from the shared root. */
type Spike = { tilt: [number, number, number]; h: number; r: number; at: number };
const SPIKES: Spike[] = [
  { tilt: [6, 0, 3], h: 1.35, r: 0.27, at: 0 },
  { tilt: [-12, 25, -24], h: 1.0, r: 0.23, at: 0.03 },
  { tilt: [14, 40, 27], h: 1.05, r: 0.23, at: 0.05 },
  { tilt: [-8, 10, 48], h: 0.7, r: 0.2, at: 0.07 },
  { tilt: [10, -20, -55], h: 0.62, r: 0.19, at: 0.09 },
];
/** Only the tall spikes carry the facet (and the shine): the draw-call budget. */
const FACETED = 3;
/** Bands of a spike, drawn in this order: edge shell (wider and a bit taller), body, light facet (a thin core that
 * shows as a stripe down the middle and turns near-white in its shine window). [band, radius, height]. */
const BANDS: [band: string, r: number, k: number][] = [['edge', 1.25, 1.07], ['body', 1, 1], ['facet', 0.38, 0.92]];
const ORDER: Record<string, number> = { edge: 0, body: 1, facet: 2 };
const cone = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 5 });

/** Shine window of tall spike i, as a 0..1 share of its SHINE-second life: the sweep runs from the middle outward. */
const shineAt = (i: number): [number, number] => [0.15 + 0.2 * i, 0.15 + 0.2 * i + 0.1];

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    edge: bandsAt([[0, p[1], 1]]),
    body: bandsAt([[0, p[2], 1]]),
    facet: bandsAt([[0, p[3], 1]]),
    pulse: bandsAt([[0, p[3], 0.85], [0.3, p[2], 0.6], [0.7, p[2], 0.25]]),
    glints: bandsAt([[0, p[3], 1], [0.3, p[4], 1], [0.7, p[3], 1]]),
    motes: bandsAt([[0, p[3], 0], [0.12, p[3], 1], [0.6, p[2], 0.9], [0.85, p[2], 0]]),
  };
  for (let i = 0; i < FACETED; i++) {
    const [a, b] = shineAt(i);
    g[`facet_loop_${i}`] = bandsAt([[0, p[3], 1], [a, p[4], 1], [b, p[3], 1]]);
  }
  return g;
};

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const sprite = (texture: 'star' | 'ring_hard', order = 4) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const spikeMesh = (s: Spike, band: string, r: number, k: number) => ({
  mode: 'mesh' as const, mesh: cone(s.r * r, s.h * k), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1,
  cull: 'none' as const, order: ORDER[band]!,
});

/** Every spike in every band for one phase; `band` decides the colour, so ids are `<band>_<phase>_<i>`. */
function spikes(phase: 'intro' | 'loop' | 'outro'): Emitter[] {
  return BANDS.flatMap(([band, r, k]) =>
    SPIKES.filter((_, i) => band !== 'facet' || i < FACETED).map((s, i) => {
      const base = { id: `${band}_${phase}_${i}`, phase, size: 1, rotation3d: s.tilt, render: spikeMesh(s, band, r, k) };
      if (phase === 'intro')
        return em({ ...base, lifetime: INTRO - s.at + 0.02, bursts: [{ time: s.at, count: 1 }], sizeOverLifetime: [[0, 0], [0.55, 1.2], [0.8, 0.97], [1, 1]] });
      // Outro: a quick swell, then the spike snaps back into the ground.
      // It starts as the last loop copy dies (0.05 s into the outro), so the two never draw at once.
      if (phase === 'outro') return em({ ...base, lifetime: END - LOOP_END - 0.04, bursts: [{ time: 0.04, count: 1 }], sizeOverLifetime: [[0, 1], [0.3, 1.08], [1, 0]] });
      // Bursts, not a rate: one copy every SHINE seconds of the looping phase, each living a hair longer.
      return em({ ...base, loop: true, lifetime: SHINE + 0.05, maxParticles: 2, bursts: [{ time: 0, count: 1 }, { time: SHINE, count: 1 }] });
    }),
  );
}

const emitters: Emitter[] = [
  // Ground pulse: a flat ring slides out from the root along the ground and fades, once a second.
  em({
    id: 'pulse', phase: 'loop', loop: true, lifetime: 1, size: 1.9, rate: 1, maxParticles: 2,
    sizeOverLifetime: [[0, 0.25], [0.4, 0.75], [1, 1]],
    render: { mode: 'horizontal' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
  }),
  ...spikes('intro'),
  ...spikes('loop'),
  ...spikes('outro'),
  // Glints: four-point stars wink on the spikes.
  em({
    id: 'glints', phase: 'loop', loop: true, lifetime: 0.32, size: [0.2, 0.28], rate: 2.5, maxParticles: 3, bursts: [],
    shape: { type: 'sphere', radius: 0.35 }, space: 'local', velocity: [0, 2.2, 0],
    sizeOverLifetime: [[0, 0], [0.4, 1.1], [1, 0]], render: sprite('star', 5),
  }),
  // Motes: small stars drift up from the cluster and fade.
  em({
    id: 'motes', phase: 'loop', loop: true, lifetime: [1.2, 1.5], size: [0.07, 0.1], rate: 3, maxParticles: 8, bursts: [],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.55, 0],
    noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.4, octaves: 1 }, render: sprite('star', 5),
  }),
];

/** Colour of an emitter id: the part before the phase (`body_loop_2` → body); loop facets keep their own shine. */
const key = (id: string) => (id.startsWith('facet_loop_') ? id : id.replace(/_(intro|loop|outro)(_\d+)?$/, ''));
const gradientsFor = (g: Record<string, Gradient>) => Object.fromEntries(emitters.map((e) => [e.id, g[key(e.id)]!]));
const BASE = gradientsFor(look(RAMPS.arcane!));

export default defineEffect({
  id: 'environment_loop/crystals',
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
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: gradientsFor(look(p)) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'glow', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.2], [0.5, 1.6], [1, 1.2]], range: 3 }],
});
