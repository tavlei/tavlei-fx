// line_wave/tidal, toon: a tall wave rises out of the ground and crashes forward along the line with foam.
// Anticipation: the water draws back: a dark trough ring sucks in at the caster's feet and a low hump swells.
// Travel: a wall of lobed water masses runs forward; the front column grows tall as it goes and its upper lobes lean
// out ahead (they move a little faster), so the crest overhangs into a pale foam curl; a lower slope trails behind.
// Each mass is three hard bands: dark back, saturated body, pale foam cap; the curl is the single brightest part.
// The wake left on the ground: flat streaks, ripple rings, foam puffs and hopping drops, with caustic glints.
// Impact: the crest dies at height and collapses forward: lobes fall and shrink, curls and spray are flung ahead, a
// flash and a spiky splat hit the ground at the far end, and a column of foam is thrown up. Linger and dissipation:
// foam drifts up and steps down in value; wake and splat go last.
// Motion: every mass rides a rising arc that reaches its top on arrival; the wake sits where ground carriers die
// (sub emitters on death). Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const P = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
/** Foam smoke pair (light, dark): lower in value and saturation than the crest. */
const SMOKE = ['#98c0da', '#7299b6'] as const;
/** Caustic accent: a cyan-teal glint, the one hue step off the blue ramp. */
const CAUSTIC = ['#c8fff4', '#4fd8d0'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter is aimed: local +X points at `to`. */
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Sub emitter: fires once per parent death, where it died. Listed after its parents. */
const sub = (o: Parameters<typeof em>[0]): Emitter => ({ ...em(o), sub: true });

/** Travel length (m) and time (s). */
const LEN = 2.0;
const RUN = 0.8;
const V = LEN / RUN;
/** Rising arc over a life `T`: reaches height `h` at its end with no vertical speed left. */
const rise = (h: number, T: number) => ({ vy: (2 * h) / T, g: (2 * h) / T ** 2 });
/** Wave masses, front column first then the trailing slope: launch delay (s), top height (m), size (m), extra forward
 * speed (m/s; the upper lobes lean out ahead into the overhang). */
const MASS: [d: number, h: number, size: number, dv: number][] = [
  [0, 0.1, 0.8, 0],
  [0, 0.42, 0.74, 0.1],
  [0, 0.78, 0.66, 0.26],
  [0, 1.08, 0.56, 0.42],
  [0.1, 0.24, 0.66, 0],
  [0.2, 0.14, 0.58, 0],
  [0.3, 0.07, 0.5, 0],
  [0.4, 0.03, 0.42, 0],
];
/** The crest lobe on top of the front column (index into MASS). */
const CREST = 3;
const WAKE = 12;

const build = (): Emitter[] => {
  const POP: [number, number][] = [[0, 0.4], [0.12, 1.35], [0.24, 1], [0.9, 1], [1, 0.8]];
  const back = bandsAt([[0, P[2], 1], [0.1, P[1], 1]]);
  const body = bandsAt([[0, P[3], 1], [0.1, P[2], 1]]);
  const foam = bandsAt([[0, P[4], 1], [0.1, P[3], 1]]);
  const layer = (id: string, i: number, scale: number, lift: number, g: Gradient, collapse: string, tex: 'puff' | 'crescent' = 'puff', rot = 0): Emitter => {
    const [d, h, size, dv] = MASS[i]!;
    const r = rise(h + lift, RUN - d);
    return em({
      id, phase: 'travel', lifetime: RUN - d, size: size * scale, rotation: rot, velocity: [V + dv, r.vy, 0], gravity: r.g,
      maxParticles: 1, bursts: [{ time: d, count: 1 }], colorOverLifetime: g, sizeOverLifetime: POP,
      subEmitters: [{ trigger: 'death', emitter: collapse }],
      render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1 },
    });
  };
  /** A collapsing lobe: replaces a mass where it died, falls forward and shrinks away in steps. */
  const collapse = (id: string, size: [number, number], g: Gradient, order?: number): Emitter =>
    sub({
      id, lifetime: [0.2, 0.34], size, rotation: [0, 360], velocity: [1.2, 0.3, 0], gravity: 7, colorOverLifetime: g,
      sizeOverLifetime: [[0, 0.8], [0.35, 0.8], [0.36, 0.6], [0.7, 0.6], [0.71, 0.35], [1, 0.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) },
    });
  const wakeSubs = ['wake', 'ripple', 'wake_foam', 'drops', 'caustics'];
  const order = MASS.map((_, i) => i).reverse();
  return [
    // ---- Anticipation: the water draws back; a dark ring sucks in at the caster's feet, a low hump swells.
    em({
      id: 'draw_ring', phase: 'anticipation', lifetime: 0.22, size: 1.4,
      colorOverLifetime: bandsAt([[0, P[1], 1], [0.4, P[2], 1], [0.75, P[3], 1]]),
      sizeOverLifetime: [[0, 1.1], [1, 0.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'trough', phase: 'anticipation', lifetime: 0.24, size: 0.9,
      colorOverLifetime: bandsAt([[0, P[0], 1], [0.5, P[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.5, 1], [1, 0.6]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'hump', phase: 'anticipation', lifetime: 0.22, size: 0.6, velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, P[1], 1], [0.45, P[2], 1]]),
      sizeOverLifetime: [[0, 0.2], [0.7, 1.1], [1, 1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // ---- Travel: ground carriers (invisible) leave the wake where they die; the tip one crashes at the far end.
    em({
      id: 'front', phase: 'travel', lifetime: [0.06, RUN - 0.05], size: 0.1, maxParticles: WAKE,
      bursts: [{ time: 0, count: WAKE }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, P[3], 0]]),
      subEmitters: wakeSubs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.1, maxParticles: 1, velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, P[3], 0]]),
      subEmitters: ['splat', 'crash_ring', 'crash_flash_back', 'crash_flash', 'crash_column', 'crash_spray', 'crash_foam']
        .map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // The wave wall, back to front so the crest draws on top: dark back, body, foam cap per mass.
    ...order.flatMap((i) => [
      layer(`back_${i}`, i, 1.2, 0, back, 'fall_back'),
      layer(`body_${i}`, i, 1, 0.03, body, 'fall_body'),
      layer(`foam_${i}`, i, 0.42, 0.34 * MASS[i]![2], foam, 'fall_foam'),
    ]),
    // The curl: a pale crescent overhanging the crest, on a darker one; the brightest shape in the frame.
    layer('curl_back', CREST, 1.08, 0.36, bandsAt([[0, P[2], 1], [0.1, P[1], 1]]), 'fall_body', 'crescent', 35),
    layer('curl', CREST, 0.9, 0.38, bandsAt([[0, P[4], 1]]), 'crash_curls', 'crescent', 35),
    // ---- Collapse: each mass falls forward and shrinks away when the wave breaks.
    collapse('fall_back', [0.5, 0.62], bandsAt([[0, P[1], 1]])),
    collapse('fall_body', [0.42, 0.52], bandsAt([[0, P[2], 1], [0.7, P[1], 1]])),
    collapse('fall_foam', [0.2, 0.26], bandsAt([[0, P[4], 1], [0.4, P[3], 1], [0.75, SMOKE[0], 1]])),
    // ---- Wake on the ground behind the crest (sub emitters of the carriers, under everything).
    sub({
      id: 'wake', lifetime: [0.6, 0.72], size: [0.5, 0.58], rotation: [0, 360], maxParticles: 16,
      colorOverLifetime: bandsAt([[0, P[3], 1], [0.2, P[2], 1], [0.55, P[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.25], [0.25, 1], [0.6, 1], [0.61, 0.7], [0.82, 0.7], [0.83, 0.4], [1, 0.4]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'ripple', lifetime: [0.45, 0.55], size: [0.5, 0.6], maxParticles: 16, bursts: [{ time: 0.05, count: 1 }],
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.7, P[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 0.8], [1, 1.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'wake_foam', lifetime: [0.45, 0.55], size: [0.24, 0.32], speed: [0.1, 0.3], rotation: [0, 360], maxParticles: 32,
      bursts: [{ time: 0.08, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, SMOKE[0], 1], [0.65, SMOKE[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.35, 1], [0.65, 0.8], [0.66, 0.5], [0.9, 0.5], [0.91, 0], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'drops', lifetime: [0.48, 0.6], size: [0.09, 0.12], speed: [0.6, 1.2], maxParticles: 48,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0.6, 3, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.7, P[2], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [0.8, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'caustics', lifetime: [0.35, 0.5], size: [0.12, 0.16], rotation: [0, 90], maxParticles: 32,
      bursts: [{ time: 0.1, count: 1 }, { time: 0.25, count: 1 }], shape: { type: 'circle', radius: 0.3 },
      colorOverLifetime: bandsAt([[0, CAUSTIC[0], 1], [0.4, CAUSTIC[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.3], [0.3, 1], [0.75, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Impact: the crest crashes down at the far end.
    sub({
      id: 'splat', lifetime: 0.62, size: 1.6, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, P[3], 1], [0.2, P[2], 1], [0.5, P[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.25, 1], [0.6, 1], [0.61, 0.75], [0.8, 0.75], [0.81, 0.45], [1, 0.45]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'crash_ring', lifetime: 0.4, size: 1.9,
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.25, P[3], 1], [0.6, P[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'crash_flash_back', lifetime: 0.14, size: 1.5, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, P[2], 1], [0.55, P[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'crash_flash', lifetime: 0.14, size: 1.2, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.55, P[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'crash_column', lifetime: [0.45, 0.55], size: [0.55, 0.68], speed: [0.2, 0.5], rotation: [0, 360], maxParticles: 4,
      bursts: [{ time: 0.02, count: 3 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0.3, 2.8, 0], gravity: 6,
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.25, P[3], 1], [0.55, P[2], 1], [0.8, P[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [0.81, 0.5], [1, 0.5]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_curls', lifetime: [0.42, 0.52], size: [0.42, 0.52], speed: [0.6, 1.0], rotation: [0, 360], maxParticles: 8,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0.5, 0.2, 0], gravity: 7,
      colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.3, 1], [0.75, 0.8], [0.76, 0.45], [1, 0.45]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_spray', lifetime: [0.36, 0.46], size: [0.14, 0.17], speed: [0.8, 1.6], maxParticles: 14,
      bursts: [{ time: 0.02, count: 12 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0.8, 3.8, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.7, P[2], 1]]),
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_foam', lifetime: [0.38, 0.46], size: [0.44, 0.52], speed: [0.3, 0.6], rotation: [0, 360], maxParticles: 6,
      bursts: [{ time: 0.1, count: 5 }], shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 0.7, 0],
      colorOverLifetime: bandsAt([[0, P[3], 1], [0.25, SMOKE[0], 1], [0.6, SMOKE[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.35, 1], [0.55, 1], [0.56, 0.7], [0.75, 0.7], [0.76, 0.4], [0.92, 0.4], [0.93, 0], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ];
};

export default defineEffect({
  id: 'line_wave/tidal',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.75,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'travel', start: 0.2, end: 0.2 + RUN },
    { name: 'impact', start: 0.2 + RUN, end: 1.25 },
    { name: 'linger', start: 1.25, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 1.75 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  emitters: build(),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.14, frequency: 18, seconds: 0.3 }] },
});
