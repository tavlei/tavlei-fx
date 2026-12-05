// environment_loop/crystals, toon: a placed cluster of glowing crystals. Four five-sided crystal spikes (cone meshes
// with their pivot at the root) fan up out of a small dark lobed rock, each in flat bands: a dark outline shell, the
// element's mid band, and a light facet down its middle. Intro: the spikes pop up one after another with a scale overshoot. Loop: the crystals hold
// still while a low, banded halo breathes behind them, star glints wink on the tips and small motes drift up; all
// looping layers repeat a whole number of times per period, so the loop has no seam. Outro: the halo dies and the
// spikes shrink back into the rock. Idle tier: small, low saturation; the halo gives the soft edge. Arcane and ice.
// Numbers are art, tuned by eye on the factory renders; none is a target.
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

const INTRO = 0.4;
const LOOP_END = 2.8;
const END = 3.55;
/** Loop period 2.4 s. Steady layers are re-born every HOLD seconds and live a hair longer, so one always covers. */
const HOLD = 0.3;

/** A crystal spike: tilt `[x, y, z]` in degrees (z leans it sideways, x toward the camera), `h` its height; it grows
 * from the shared root, which the rock hides. */
type Spike = { tilt: [number, number, number]; h: number; at: number };
const SPIKES: Spike[] = [
  { tilt: [8, 0, 4], h: 1.25, at: 0 },
  { tilt: [-10, 20, -28], h: 0.9, at: 0.06 },
  { tilt: [12, 40, 30], h: 0.95, at: 0.1 },
  { tilt: [-6, 10, 54], h: 0.6, at: 0.16 },
];
/** Bands of a spike, drawn in this order: outline shell (wider and a bit taller), body, light facet (a thin core that
 * shows as a stripe down the middle). [band, radius, height factor]. */
const BANDS: [band: string, r: number, k: number][] = [['ink', 0.2, 1.08], ['body', 0.16, 1], ['facet', 0.06, 0.92]];
/** Draw order per band: the shell first, the facet on top. */
const ORDER: Record<string, number> = { ink: 0, body: 1, facet: 2 };
const cone = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 5 });

const look = (p: Palette): Record<string, Gradient> => ({
  halo: bandsAt([[0, p[1], 0], [0.2, p[2], 0.12], [0.8, p[1], 0], [0.95, p[1], 0]]),
  ink: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  facet: bandsAt([[0, p[3], 1]]),
  rock: bandsAt([[0, '#1e1c26', 1]]),
  glints: bandsAt([[0, p[3], 1], [0.3, p[4], 1], [0.7, p[3], 1]]),
  motes: bandsAt([[0, p[3], 0], [0.15, p[3], 0.9], [0.6, p[2], 0.8], [0.85, p[2], 0]]),
});

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const sprite = (texture: 'disc' | 'star' | 'puff' | 'streak' | 'soft_circle', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ mode: 'billboard' as const, texture, blend, intensity: 1 });

/** Every spike in every band for one phase; `band` decides the colour, so ids are `<band>_<phase>_<i>`. */
function spikes(phase: 'intro' | 'loop' | 'outro'): Emitter[] {
  return BANDS.flatMap(([band, r, k]) =>
    SPIKES.map((s, i) => {
      const base = {
        id: `${band}_${phase}_${i}`, phase, size: 1, rotation3d: s.tilt,
        render: { mode: 'mesh' as const, mesh: cone(r * (0.6 + 0.4 * s.h), s.h * k), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: ORDER[band]! },
      };
      if (phase === 'intro')
        return em({ ...base, lifetime: INTRO - s.at + 0.02, bursts: [{ time: s.at, count: 1 }], sizeOverLifetime: [[0, 0], [0.5, 1.18], [0.8, 0.96], [1, 1]] });
      // Outro: full size while the last loop copies run out, then a quick swell and shrink into the rock.
      if (phase === 'outro') return em({ ...base, lifetime: 0.7, sizeOverLifetime: [[0, 1], [0.6, 1], [0.7, 1.06], [1, 0]] });
      return em({ ...base, loop: true, lifetime: HOLD + 0.1, rate: 1 / HOLD, maxParticles: 3 });
    }),
  );
}

/** The rock in front of the roots: a dark lobed shape with a lighter top lobe, steady in every phase. */
const rock = (id: string, size: number, phase: 'intro' | 'loop' | 'outro', life: number, rate = 0): Emitter =>
  em({ id, phase, loop: rate > 0, lifetime: life, size, rate, rotation: 10, render: { ...sprite('puff'), order: 3 } });

const emitters: Emitter[] = [
  // Halo: the only soft layer, small and faint; breathes once per period (alpha 0 at both ends, so the re-birth does
  // not pop).
  em({ id: 'halo', phase: 'loop', loop: true, lifetime: 2.4, size: 1.3, rate: 1 / 2.4, render: sprite('soft_circle'), sizeOverLifetime: [[0, 0.85], [0.5, 1.05], [1, 0.85]] }),
  ...spikes('intro'),
  ...spikes('loop'),
  ...spikes('outro'),
  // Glints: four-point stars wink near the tips.
  em({
    id: 'glints', phase: 'loop', loop: true, lifetime: 0.3, size: [0.16, 0.24], rate: 2.5, maxParticles: 3, bursts: [],
    shape: { type: 'sphere', radius: 0.45 }, space: 'local', velocity: [0, 0, 0],
    sizeOverLifetime: [[0, 0], [0.4, 1.1], [1, 0]], render: sprite('star'),
  }),
  // Motes: small stars drift up from the cluster and fade.
  em({
    id: 'motes', phase: 'loop', loop: true, lifetime: [1.1, 1.3], size: [0.05, 0.07], rate: 3.33, maxParticles: 6, bursts: [],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.45, 0],
    noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.4, octaves: 1 }, render: sprite('star'),
  }),
  rock('rock_intro', 0.62, 'intro', INTRO + 0.02),
  { ...rock('rock', 0.62, 'loop', HOLD + 0.1, 1 / HOLD), maxParticles: 3 },
  rock('rock_outro', 0.62, 'outro', 0.75),
];

/** Colour of an emitter id: the part before the phase (`body_loop_2` → body, `rock_top_outro` → rock_top). */
const key = (id: string) => id.replace(/_(intro|loop|outro)(_\d+)?$/, '');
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
