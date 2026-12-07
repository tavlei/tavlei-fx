// world_ui/range_ring, toon (neutral; idle): a thin ring lying on the ground that marks an ability's range. The ring is
// three flat bands (a dark slate outline shell, a mid slate body, a thin near-white core line, the brightest value),
// and inside it a soft inner edge built as three stepped bands that thin out toward the centre (the idle tier's blurry
// read, still hard-edged). Once per loop a pale sweep ring runs out from the middle to the edge, fading in bands; when
// it lands, the ring gives a small scale pop and its core flashes pale for one frame, then settles. Clean and quiet:
// no sparks. Idle tier: small and muted. The loop is seamless: every persistent piece lives exactly one period and is
// reborn in the same state, and the sweep dies before the period ends. Elevated rig view (it lies flat). Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s): one sweep per period. */
const P = 2.0;
/** Frame k (1..12) of the rig sheet as a fraction of the period (frameTime = duration * (i + 0.5) / 12). */
const F = (k: number) => (k - 0.5) / 12;
/** The sweep is born on frame 1.5 and lands on the ring on frame 5. */
const T_SWEEP = F(1.6);
const T_LAND = F(5);

/** Ring scale over one period: still, a small pop as the sweep lands, settle. Same value at 0 and 1. */
const POP: Curve = [[0, 1], [F(4.4), 1], [T_LAND, 1.045], [F(5.6), 0.985], [F(6.3), 1], [1, 1]];
/** The core's pale flash spans the landing frame only. */
const FLASH_ON = F(4.6);
const FLASH_OFF = F(5.5);

const c = {
  ink: SLATE[0],
  body: SLATE[1],
  mid: SLATE[2],
  hi: SLATE[3],
  core: SLATE[4],
};

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>, order?: number) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  ...(order === undefined ? {} : { order }),
});
const ring = (inner: number, outer: number, order?: number) =>
  meshRender({ procedural: 'ring', inner, outer, segments: 96 }, order);

/** Range radius (m): the outer edge of the ring body. */
const R = 1.25;

/** One persistent piece: one particle per period, reborn in the same state (seamless). */
const persist = (id: string, render: Emitter['render'], colour: Gradient, size: Curve = POP): Emitter => ({
  id, anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: size,
  textureSheet: FLAT, colorOverLifetime: colour, render,
});
const flat = (colour: string, a = 1) => bandsAt([[0, colour, a]]);
const flashing = (base: string, flash: string, a = 1): Gradient =>
  bandsAt([[0, base, a], [FLASH_ON, flash, a], [FLASH_OFF, base, a]]);

// Back to front: the soft inner edge (three stepped bands, faintest innermost), then the ring outline shell, body and
// core line on top. Bands overlap their neighbours a little so no seam shows between them.
const emitters: Emitter[] = [
  persist('edge3', ring(R * 0.76, R * 0.86, -1), flat(c.body, 0.12)),
  persist('edge2', ring(R * 0.85, R * 0.92, -1), flat(c.body, 0.24)),
  persist('edge1', ring(R * 0.91, R * 0.96, -1), flat(c.body, 0.4)),
  persist('ring_ink', ring(R * 0.94, R * 1.025), flat(c.ink, 0.95)),
  persist('ring', ring(R * 0.955, R * 1.0), flashing(c.mid, c.hi)),
  persist('ring_core', ring(R * 0.97, R * 0.985, 1), flashing(c.hi, c.core)),
  {
    // The sweep: a thin pale ring runs out from the middle and lands on the ring edge, fading in three bands.
    id: 'sweep', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: (T_LAND - T_SWEEP) * P + 0.18,
    speed: 0, size: 1, rate: 0, bursts: [{ time: T_SWEEP * P, count: 1 }], shape: { type: 'point' }, space: 'local',
    sizeOverLifetime: [[0, 0.3], [0.45, 0.72], [0.8, 0.96], [1, 1.0]], textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, c.mid, 0.8], [0.4, c.mid, 0.62], [0.72, c.body, 0.45], [0.88, c.body, 0.22]]),
    render: ring(R * 0.9, R * 0.95, -1),
  },
];

export default defineEffect({
  id: 'world_ui/range_ring',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
