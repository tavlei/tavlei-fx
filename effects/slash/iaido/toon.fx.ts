// slash/iaido, toon: a quick-draw cut. A tiny glint winks at the attacker's hip, then ONE thin horizontal line flashes across
// the target (outline, element body, hot core), and everything holds still for a beat. Then the cut bursts open: a
// white-hot streak flashes along the cut line itself, the line swells into a thin tapered sliver (pointed tips, a slight
// bow, ink shell, element body, hot core) that steps thinner over two key poses, sparks and shards fly out of the cut,
// and dust is left hanging along it while a thin scar of the line steps away last.
// Lines are stretched discs placed by an unseen carrier (spec/src/bands.ts `carry`, `capsule`), so the outline, body and
// core bands share one stroke; the sliver is a wide flat crescent mesh hung below its carrier so all its shells share
// one arc centre. Elements: physical and lightning (lightning flickers its line bands).
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** One flat-banded look per gradient key; emitter ids map to a key by dropping a `_carrier` suffix. */
const look = (p: Palette, flicker: boolean): Record<string, Gradient> => {
  const [ink, mid, sat, warm, hot] = p;
  // lightning: the held line flickers between its hot core and its saturated band in flat steps
  const line = flicker
    ? bandsAt([[0, hot, 1], [0.3, sat, 1], [0.5, hot, 1], [0.75, sat, 1]])
    : bandsAt([[0, hot, 1]]);
  return {
    hidden: bandsAt([[0, mid, 0]]),
    glint_outline: bandsAt([[0, ink, 1]]),
    glint: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    line_outline: bandsAt([[0, ink, 1]]),
    line_body: flicker ? bandsAt([[0, sat, 1], [0.45, mid, 1], [0.6, sat, 1]]) : bandsAt([[0, sat, 1], [0.5, sat, 1]]),
    line_core: line,
    sliver_outline: bandsAt([[0, ink, 1]]),
    sliver_body: flicker ? bandsAt([[0, sat, 1], [0.5, warm, 1]]) : bandsAt([[0, warm, 1], [0.5, sat, 1]]),
    sliver_core: bandsAt([[0, hot, 1]]),
    settle_outline: bandsAt([[0, ink, 1], [0.6, ink, 0.85]]),
    settle_body: bandsAt([[0, sat, 1], [0.55, mid, 1]]),
    settle_core: bandsAt([[0, warm, 1], [0.5, sat, 1]]),
    streak_outline: bandsAt([[0, ink, 1]]),
    streak: bandsAt([[0, hot, 1]]),
    scar_outline: bandsAt([[0, ink, 1]]),
    scar: bandsAt([[0, sat, 1], [0.5, mid, 1]]),
    trail_outline: bandsAt([[0, ink, 1]]),
    trail: bandsAt([[0, hot, 1]]),
    sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    shards: bandsAt([[0, sat, 1], [0.5, mid, 1], [0.8, mid, 0.6]]),
    dust: bandsAt([[0, sat, 1], [0.35, mid, 1]]),
    crackle: flicker ? bandsAt([[0, warm, 1], [0.34, sat, 1], [0.67, mid, 1]]) : bandsAt([[0, hot, 0]]),
    bolt_outline: flicker ? bandsAt([[0, ink, 1], [0.35, ink, 0], [0.5, ink, 1]]) : bandsAt([[0, ink, 0]]),
    bolt: flicker ? bandsAt([[0, hot, 1], [0.35, hot, 0], [0.5, sat, 1]]) : bandsAt([[0, hot, 0]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'lightning')]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) => (id.endsWith('_carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Phase starts; burst times are relative to their phase, so `at` turns an effect time into phase + burst time. */
const T_IMPACT = 0.08;
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };

/** Carrier flight time. On the rig a carried band shows up about 0.08 s after its carrier's burst (`LEAD`). */
const CARRY = 0.035;
const LEAD = 0.08;
type Curve = [number, number][];
/**
 * One band of a straight stroke from `a` to `b` (metres, relative to the target, +x along the attack): a stretched
 * disc born where an unseen carrier dies, so bands of any width cover the same stroke. Visible at about time `t`.
 */
const band = (
  id: string, anchor: 'source' | 'target', t: number, a: Vec3, b: Vec3,
  width: number, life: number, sizeOverLifetime: Curve, order?: number,
): Emitter[] => {
  const c = capsule(a, b, width, { drift: 0.1 });
  return [
    {
      id: `${id}_carrier`, phase: at(t - LEAD).phase, anchor, aim: true, ...once(at(t - LEAD).time), lifetime: CARRY, size: 0.02,
      shape: { type: 'point' }, space: 'local', velocity: carry(c.head, CARRY), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: id }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      id, sub: true, anchor, aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: life, speed: 0, size: width,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: c.velocity, colorOverLifetime: [],
      sizeOverLifetime,
      render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, ...(order ? { order } : {}) },
    },
  ];
};

// The draw line: thin, long, a hair of downward tilt toward the attack side; it spans the target from behind it.
const LINE_A: Vec3 = [-2.0, 0.07, 0];
const LINE_B: Vec3 = [0.95, -0.03, 0];
const T_LINE = 0.08;
const T_OPEN = 0.215;
const LINE_LIFE = T_OPEN - T_LINE + 0.01;
const LINE_POP: Curve = [[0, 0.7], [0.1, 1.4], [0.25, 1], [1, 1]];
// The sliver: a wide, flat crescent (radius R, so its tips taper to points and it bows up a hair): a near-flat top edge
// on the cut, its belly hanging under it. Its arc centre hangs R below; yaw 90 stands the arc above that centre, and
// yaw 88 tilts it down toward the attack like the line (the arc's direction is (cos yaw, sin yaw)).
// CUT_MID is the middle of its top edge, raised half a body width so the cut line (the streak) runs through its middle.
const R = 5;
const YAW = 88;
const CUT_MID: Vec3 = [-0.4, 0.32, 0];
const DIR: Vec3 = [Math.cos((YAW * Math.PI) / 180), Math.sin((YAW * Math.PI) / 180), 0];
/** Arc (degrees) for a chord of `len` metres at radius `r`. */
const arcFor = (len: number, r: number) => (2 * Math.asin(len / 2 / r) * 180) / Math.PI;
const CENTRE: Vec3 = [CUT_MID[0] - DIR[0] * R, CUT_MID[1] - DIR[1] * R, 0];
/** One shell of the sliver: `dr` outward, `width` across at the middle, `len` chord; shown at about `t` for `life`. */
const sliver = (id: string, t: number, dr: number, width: number, len: number, life: number, order?: number): Emitter[] => {
  const c = at(t - LEAD);
  return [
    {
      id: `${id}_carrier`, phase: c.phase, anchor: 'target', aim: true, ...once(c.time), lifetime: CARRY, size: 0.02,
      shape: { type: 'point' }, space: 'local', velocity: carry(CENTRE, CARRY), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: id }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      id, sub: true, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: life, speed: 0, size: 1,
      bursts: [{ time: 0, count: 1 }], rotation3d: [90, YAW, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
      render: {
        mode: 'mesh', mesh: { procedural: 'crescent', radius: R + dr, width, arc: arcFor(len, R + dr), segments: 96 },
        texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', ...(order ? { order } : {}),
      },
    },
  ];
};
/** Pose 1 (open, ~2 frames): widest, longest. Pose 2 (settle, ~3 frames): thinner, as the cut closes to the scar. */
const OPEN_LIFE = 0.08;
const SETTLE_LIFE = 0.11;
const SCAR_A: Vec3 = [-1.6, 0.06, 0];
const SCAR_B: Vec3 = [0.85, -0.02, 0];

/** Lightning only (physical draws them at alpha 0): jagged bolts forking off the open cut, one flicker. */
const BOLTS: Vec3[][] = [
  [[-0.2, 0.1, 0], [-0.02, 0.42, 0], [0.24, 0.34, 0], [0.4, 0.68, 0]],
  [[0.2, -0.08, 0], [0.4, -0.38, 0], [0.64, -0.3, 0], [0.8, -0.6, 0]],
  [[-0.9, 0.08, 0], [-1.1, 0.36, 0], [-0.86, 0.5, 0]],
];
const bolts: Emitter[] = (['bolt_outline', 'bolt'] as const).flatMap((id) =>
  BOLTS.flatMap((pts, k) => pts.slice(1).flatMap((b, j) =>
    band(`${id}_${k}_${j}`, 'target', T_OPEN + 0.01, pts[j]!, b, id === 'bolt' ? 0.075 : 0.135, 0.16,
      [[0, 1.2], [0.3, 1], [1, 0.8]]))));

const emitters: Emitter[] = [
  {
    // Residue: dust hanging along the cut line, drifting with the attack and rising a little; the last layer to go.
    id: 'dust', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: 0.46, speed: [0.15, 0.4], size: [0.26, 0.38], bursts: [{ time: T_OPEN + 0.05 - T_IMPACT, count: 6 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.45 }, space: 'local', velocity: [0.5, 0.25, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Anticipation: a small banded glint at the attacker's hip (the blade leaving the sheath), one frame.
  {
    id: 'glint_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0), lifetime: 0.07, size: 0.62,
    rotation: 12, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'glint', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0), lifetime: 0.07, size: 0.46,
    rotation: 12, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // The draw: one thin line across the target, held still until the cut opens.
  ...band('line_outline', 'target', T_LINE, LINE_A, LINE_B, 0.42, LINE_LIFE, LINE_POP),
  ...band('line_body', 'target', T_LINE, LINE_A, LINE_B, 0.3, LINE_LIFE, LINE_POP),
  ...band('line_core', 'target', T_LINE, LINE_A, LINE_B, 0.13, LINE_LIFE, LINE_POP),
  // The scar: a thin line left where the lens closes, stepping away last.
  ...band('scar_outline', 'target', T_OPEN + 0.19, SCAR_A, SCAR_B, 0.34, 0.32, [[0, 1], [0.6, 0.85], [1, 0.4]]),
  ...band('scar', 'target', T_OPEN + 0.19, SCAR_A, SCAR_B, 0.2, 0.32, [[0, 1], [0.6, 0.85], [1, 0.4]]),
  // The cut bursts open. Pose 1: the sliver at its widest, a white-hot streak flashing along the cut line over it.
  // About 2x the settle pose, with a wide white core: the peak frame is the brightest and widest of the effect.
  ...sliver('sliver_outline', T_OPEN, 0.05, 0.62, 2.9, OPEN_LIFE),
  ...sliver('sliver_body', T_OPEN, 0, 0.5, 2.75, OPEN_LIFE),
  ...sliver('sliver_core', T_OPEN, -0.05, 0.28, 2.4, OPEN_LIFE),
  // the outline sits UNDER the sliver (order -1), so it rims only the streak's ends past the tips, never crossing the core
  ...band('streak_outline', 'target', T_OPEN, [-2.3, 0.08, 0], [1.2, -0.04, 0], 0.27, 0.07, [[0, 0.8], [0.4, 1.1], [1, 0.9]], -1),
  ...band('streak', 'target', T_OPEN, [-2.3, 0.08, 0], [1.2, -0.04, 0], 0.08, 0.07, [[0, 0.8], [0.4, 1.1], [1, 0.9]], 1),
  // Pose 2: thinner and a little shorter, the hot core gone to warm; then the scar takes over.
  ...sliver('settle_outline', T_OPEN + OPEN_LIFE, 0.03, 0.2, 2.5, SETTLE_LIFE),
  ...sliver('settle_body', T_OPEN + OPEN_LIFE, 0, 0.14, 2.35, SETTLE_LIFE),
  ...sliver('settle_core', T_OPEN + OPEN_LIFE, -0.015, 0.05, 1.8, SETTLE_LIFE),
  // Frame 5: a one-frame white crescent trail along the cut ties the flash to the debris and dust.
  ...band('trail_outline', 'target', T_OPEN + 0.08, [-1.5, 0.08, 0], [0.8, -0.03, 0], 0.4, 0.07, [[0, 1], [1, 0.7]], -1),
  ...band('trail', 'target', T_OPEN + 0.08, [-1.5, 0.08, 0], [0.8, -0.03, 0], 0.2, 0.07, [[0, 1], [1, 0.7]], 1),
  ...bolts,
  {
    // Sparks burst out of the opened cut, mostly up (the target sits near the frame's attack-side edge), falling and skipping.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 18,
    lifetime: [0.25, 0.4], speed: [2, 3.6], size: [0.05, 0.075], bursts: [{ time: T_OPEN + 0.01 - T_IMPACT, count: 14 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'local', velocity: [-0.3, 1.1, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Crackle (lightning only; physical draws it at alpha 0): six-ray sparks winking on and off along the open cut.
    id: 'crackle', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 12,
    lifetime: 0.06, speed: 0, size: [0.32, 0.5], rotation: [0, 360],
    bursts: [0, 0.04, 0.08, 0.12, 0.17].map((d) => ({ time: T_OPEN - T_IMPACT + d, count: 2 })),
    shape: { type: 'sphere', radius: 0.7 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.1], [0.5, 0.9], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Shards: a few slivers knocked off the cut, tumbling down.
    id: 'shards', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.4, 0.55], speed: [1, 2.2], size: [0.08, 0.11], bursts: [{ time: T_OPEN + 0.02 - T_IMPACT, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local', velocity: [0.5, 1.2, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));

export default defineEffect({
  id: 'slash/iaido',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.08 } },
});
