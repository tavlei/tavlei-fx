// ground_slam/crater, toon (fire, earth; ultimate): something falls from high and punches a deep crater. Anticipation:
// a dark shadow spreads on the ground in steps while an outlined lobed ball (a burning boulder for fire, a rock for
// earth) drops in from above on a short streak. Impact: a six-ray flash over a dark backing burst, a deep lobed bowl
// opens (a dark pit with a hot or deep-shadow heart), a lumpy rim of outlined
// clods pops up round it, a flat shock ring with a dark backing snaps out, light and dark rock pyramids are thrown
// high and fall back, sparks or grit fly. Hold: a tall dust crown rises out of the crater: two tiers of outlined lobed puffs (an
// inner tall tier, an outer wide tier) climb and spread, each a dark shell under a body with a light cap; for fire they
// start as flame bands and cool into smoke. Dissipation: the crown and the clods shrink away (toon puffs shrink, never
// fade), the bowl's heart cools and the pit shrinks away last. Every puff flies on a fixed velocity, so its shell stays
// concentric. Elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps (dark to light) plus the smoke the crown cools into (dark, mid, light) and the pit. */
type Look = { p: P; smoke: readonly [string, string, string]; pit: string; heart: readonly [string, string, string] };
const LOOKS: Record<string, Look> = {
  fire: {
    p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
    smoke: ['#2a1612', '#5c3a30', '#94705c'],
    pit: '#1e0a08',
    heart: ['#ffb23a', '#ee5a14', '#a3200c'],
  },
  earth: {
    p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
    smoke: ['#2a1c10', '#6b4a26', '#b0803c'],
    pit: '#1e140a',
    heart: ['#120c06', '#120c06', '#120c06'],
  },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (l: Look) => Gradient };
const HIDDEN = () => bandsAt([[0, '#000000', 0]]);

const em = (o: Pick<Layer, 'id' | 'lifetime' | 'size' | 'render' | 'col'> & Partial<Layer>): Layer => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
type Tex = 'disc' | 'puff' | 'flash' | 'streak' | 'star';
const BB = (texture: Tex, order: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });
const HZ = (texture: Tex, order: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const DUR = 2.0;
const ANT = 0.33; // impact time
const FALL_Y = 2.4;

const CL = 0.04; // carrier life
const carrier = (id: string, phase: Emitter['phase'], time: number, at: [number, number, number], subs: string[]): Layer => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(at, CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: BB('disc', 0), col: HIDDEN,
});

// ---- Dust crown: [vx, vy, vz, size, gravity, life, delay]. Inner tier tall, outer tier wide and low.
type Puff = [vx: number, vy: number, vz: number, s: number, g: number, life: number, delay: number];
const CROWN: Puff[] = [];
for (let k = 0; k < 6; k++) {
  const a = (k * 60 + 10) * (Math.PI / 180);
  CROWN.push([Math.cos(a) * 0.8, 4.1 + (k % 2) * 0.35, Math.sin(a) * 0.8, 0.78 + (k % 3) * 0.06, 4.8, 1.2 + (k % 2) * 0.08, 0.04 + (k % 3) * 0.02]);
}
for (let k = 0; k < 7; k++) {
  const a = (k * (360 / 7) + 35) * (Math.PI / 180);
  CROWN.push([Math.cos(a) * 1.45, 2.2 + (k % 2) * 0.3, Math.sin(a) * 1.45, 0.8 + (k % 2) * 0.1, 3.2, 1.0 + (k % 3) * 0.06, 0.02 + (k % 2) * 0.02]);
}
const CROWN_POP: [number, number][] = [[0, 0.3], [0.06, 1.18], [0.12, 0.95], [0.18, 1], [0.55, 1.12], [0.75, 1.0], [0.9, 0.55], [1, 0]];

const crown = (): Layer[] => CROWN.flatMap(([vx, vy, vz, s, g, life, delay], k) => {
  const base = {
    phase: 'impact' as const, lifetime: life, bursts: [{ time: delay, count: 1 }], gravity: g,
    velocity: [vx, vy, vz] as [number, number, number], rotation: k * 53, sizeOverLifetime: CROWN_POP,
  };
  const out: Layer[] = [
    em({
      id: `crown${k}_ol`, ...base, size: s + 0.2, render: BB('puff', 2),
      col: (l) => bandsAt([[0, l.p[1], 1], [0.28, l.smoke[0], 1], [0.75, l.smoke[0], 0.9]]),
    }),
    em({
      id: `crown${k}`, ...base, size: s, render: BB('puff', 3),
      col: (l) => bandsAt([[0, l.p[3], 1], [0.12, l.p[2], 1], [0.32, l.smoke[1], 1]]),
    }),
  ];
  if (k < 6) out.push(em({
    id: `crown${k}_hi`, ...base, size: s * 0.4, velocity: [vx - 0.14, vy + 0.14, vz], render: BB('disc', 4),
    col: (l) => bandsAt([[0, l.p[4], 1], [0.12, l.p[3], 1], [0.32, l.smoke[2], 1]]),
  }));
  return out;
});

// ---- Rocks: low-poly pyramids thrown high, light and dark chunks mixed (each mesh emitter is its own draw call, so
// no per-rock outline shells: the dark chunks carry the silhouette on light ground).
const ROCK_MESH = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.08, height: 0.75, segments: 4 };
const rock = (id: string, count: number, size: [number, number], col: Layer['col']): Layer => em({
  id, phase: 'impact', lifetime: [1.05, 1.3], size, speed: [0.9, 1.6], maxParticles: count + 2, bursts: [{ time: 0.01, count }],
  shape: { type: 'cone', angle: 32, radius: 0.35 }, velocity: [0, 4.6, 0], gravity: 9.5, textureSheet: SOLID,
  rotation3d: [[0, 360], [0, 360], [0, 360]], collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
  sizeOverLifetime: [[0, 1.15], [0.12, 1], [0.8, 1], [1, 0]], col,
  render: { mode: 'mesh', mesh: ROCK_MESH, texture: 'disc', blend: 'alpha', intensity: 1, order: 6 },
});
const rocks = (): Layer[] => [
  rock('rocks_dark', 5, [0.3, 0.4], (l) => bandsAt([[0, l.p[1], 1], [0.4, l.p[0], 1]])),
  rock('rocks', 6, [0.24, 0.34], (l) => bandsAt([[0, l.p[3], 1], [0.2, l.p[2], 1], [0.6, l.p[1], 1]])),
];

// ---- Rim clods: carriers to a ring round the pit.
/** [angle deg, distance m, size, rotation]: irregular on purpose. */
const CLODS: [number, number, number, number][] = [
  [8, 1.1, 0.56, 10], [62, 0.92, 0.36, 70], [101, 1.12, 0.48, 35], [205, 1.0, 0.6, 120], [248, 1.15, 0.34, 15], [318, 0.95, 0.44, 80],
];
const RIM_POP: [number, number][] = [[0, 0], [0.05, 1.2], [0.1, 0.95], [0.15, 1], [0.7, 1], [0.85, 0.6], [1, 0]];

const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1,
});
const REACH = 1.35;
const RING_POP: [number, number][] = [[0, 0.15], [0.14, 1.1], [0.24, 0.96], [0.32, 1], [0.75, 1.06], [1, 0.6]];

const layers: Layer[] = [
  // ---- Ground: the shadow, the bowl and its heart (under everything).
  em({
    id: 'shadow', phase: 'anticipation', lifetime: ANT + 0.02, size: 2.2,
    sizeOverLifetime: [[0, 0.3], [0.33, 0.3], [0.34, 0.55], [0.66, 0.55], [0.67, 0.8], [1, 0.9]],
    col: (l) => bandsAt([[0, l.p[0], 0.35], [0.34, l.p[0], 0.55], [0.67, l.p[0], 0.75]]), render: HZ('disc', -3),
  }),
  em({
    id: 'bowl', phase: 'impact', lifetime: DUR - ANT - 0.02, size: 2.5, rotation: 30,
    sizeOverLifetime: [[0, 0.3], [0.04, 1.1], [0.08, 1], [0.72, 0.95], [0.88, 0.6], [1, 0]],
    col: (l) => bandsAt([[0, l.pit, 1]]), render: HZ('puff', -2),
  }),
  carrier('bowl2_seed', 'impact', 0, [0.55, 0, -0.3], ['bowl2']),
  em({
    id: 'bowl2', sub: true, lifetime: DUR - ANT - 0.12, size: 1.6, rotation: 50,
    sizeOverLifetime: [[0, 0.3], [0.05, 1.1], [0.1, 1], [0.65, 0.95], [0.85, 0.5], [1, 0]],
    col: (l) => bandsAt([[0, l.pit, 1]]), render: HZ('puff', -2),
  }),
  em({
    id: 'heart', phase: 'impact', lifetime: DUR - ANT - 0.1, size: 1.25, rotation: 75, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.05, 1.15], [0.1, 1], [0.6, 0.9], [0.85, 0.5], [1, 0]],
    col: (l) => bandsAt([[0, l.heart[0], 1], [0.25, l.heart[1], 1], [0.55, l.heart[2], 1]]), render: HZ('puff', -2),
  }),
  // ---- Shock ring on the ground: dark backing band, then a light band.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.62, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP,
    col: (l) => bandsAt([[0, l.p[0], 1], [0.75, l.p[0], 0.5]]), render: flatRing(REACH * 0.8, REACH * 1.04),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.62, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP,
    col: (l) => bandsAt([[0, l.p[4], 1], [0.15, l.p[3], 1], [0.4, l.p[2], 1], [0.75, l.p[2], 0.5]]), render: flatRing(REACH * 0.84, REACH),
  }),
  // ---- Anticipation: the faller drops in as one comet: a tapered ribbon tail grows from the ball (a dark outline
  // ribbon under a light one, both on the ball's own path, so the shell stays round the tail), the ball on top.
  carrier('fall_seed', 'anticipation', 0, [0, FALL_Y, 0], ['fall_ol', 'fall', 'ball_ol', 'ball', 'fall_hi']),
  ...(['fall_ol', 'fall', 'fall_hi'] as const).map((id, i) => em({
    id, sub: true, lifetime: 0.3, size: [0.56, 0.4, 0.22][i]!, velocity: i === 2 ? [-0.3, -FALL_Y / 0.295 + 0.3, 0] : [0, -FALL_Y / 0.295, 0],
    rotation: 20,
    ...(i < 2 ? { trail: { lifetime: 0.4, width: [[0, 1], [0.3, 0.75], [1, 0]] as [number, number][], colorOverTrail: bandsAt([[0, '#ffffff', 1]]), minVertexDistance: 0 } } : {}),
    col: (l) => [bandsAt([[0, l.p[0], 1]]), bandsAt([[0, l.p[2], 1], [0.5, l.p[3], 1]]), bandsAt([[0, l.p[4], 1]])][i]!,
    render: BB('disc', 7 + i),
  })),
  ...(['ball_ol', 'ball'] as const).map((id, i) => em({
    id, sub: true, lifetime: 0.3, size: [0.66, 0.5][i]!, velocity: [0, -FALL_Y / 0.295, 0],
    sizeOverLifetime: [[0, 0.8], [0.5, 1], [0.92, 1.05], [1, 0.85]],
    col: (l) => [bandsAt([[0, l.p[0], 1]]), bandsAt([[0, l.p[2], 1], [0.5, l.p[3], 1]])][i]!,
    render: BB('disc', 7 + i),
  })),
  // ---- Rim clods: an uneven lip round the pit (different sizes, angles and distances, a gap on one side).
  ...CLODS.flatMap(([deg, r, size, rot], k): Layer[] => {
    const a = (deg * Math.PI) / 180;
    const subs = [`clod${k}_ol`, `clod${k}`];
    return [
      carrier(`rim_seed${k}`, 'impact', 0.01 + (k % 3) * 0.015, [Math.cos(a) * r, 0.1, Math.sin(a) * r], subs),
      em({
        id: subs[0]!, sub: true, lifetime: 1.3 + (k % 2) * 0.15, size: size + 0.14, rotation: rot, sizeOverLifetime: RIM_POP,
        col: (l) => bandsAt([[0, l.p[0], 1]]), render: BB('puff', 2),
      }),
      em({
        id: subs[1]!, sub: true, lifetime: 1.3 + (k % 2) * 0.15, size, rotation: rot, sizeOverLifetime: RIM_POP,
        col: (l) => bandsAt([[0, l.p[3], 1], [0.1, l.p[2], 1], [0.45, l.p[1], 1]]), render: BB('puff', 3),
      }),
    ];
  }),
  // ---- Crown, rocks.
  ...crown(),
  ...rocks(),
  // Sparks (fire embers, earth grit).
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.35, 0.55], size: [0.12, 0.17], speed: [2.2, 3.6], maxParticles: 22,
    bursts: [{ time: 0, count: 18 }], shape: { type: 'cone', angle: 45, radius: 0.3 }, velocity: [0, 2.8, 0], gravity: 9,
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    col: (l) => bandsAt([[0, l.p[4], 1], [0.3, l.p[3], 1], [0.65, l.p[2], 1]]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
  }),
  // ---- Flash at the hit: dark backing burst, then the light burst.
  carrier('flash_seed', 'impact', 0, [0, 0.45, 0], ['flash_back', 'flash']),
  em({
    id: 'flash_back', sub: true, lifetime: 0.15, size: 4.0, rotation: 40,
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.8]], col: (l) => bandsAt([[0, l.p[1], 1], [0.5, l.p[0], 1]]), render: BB('flash', 10),
  }),
  em({
    id: 'flash', sub: true, lifetime: 0.13, size: 3.2, rotation: 10,
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.7]], col: (l) => bandsAt([[0, l.p[4], 1], [0.45, l.p[3], 1]]), render: BB('flash', 10),
  }),
];

const grads = (l: Look) => Object.fromEntries(layers.map((x) => [x.id, x.col(l)]));
const DEF = 'earth';

export default defineEffect({
  id: 'ground_slam/crater',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['caster', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'impact', start: ANT, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: DUR },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: DEF,
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(LOOKS[DEF]!) })) as Emitter[],
  lights: [{ id: 'hit', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 6], [0.25, 2.5], [1, 0.5]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.25, frequency: 20, seconds: 0.45 }], hitstop: { seconds: 0.1 } },
});
