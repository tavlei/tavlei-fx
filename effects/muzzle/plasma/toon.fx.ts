// muzzle/plasma, toon, lightning (and tech): the firing flash of a plasma gun at the barrel (basic intensity), pointing at
// `to`. No smoke. Very short: an outlined plasma ball pops at the muzzle (indigo outline, blue body, near-white heart)
// and a pointed plasma dart shoots forward out of it to hand over to the projectile. Crackling arcs (zigzag bolts in
// three hard bands) snap out round the muzzle in two flickers, the second set at new angles; two thin plasma rings are
// thrown forward along the firing line, and a few small crackle sparks spit out and blink away. Layers die in order:
// heart, dart, ball, arcs, rings, sparks. Tech swaps the ramp for the tech one (cyan body on a deep-blue outline).
// Light-background read: every shape is alpha with the ramp's second stop as its outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Arcs: a stretched streak reaches from its head back against its velocity. An unseen carrier (`carry`) flies to the
// tip P2 and fires segment B there; segment A starts at the muzzle. Both swell from their pointed end back to the
// elbow P1: a bent bolt, thick at the elbow and pointed at both ends. Bands share the path, not the width.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const at = { anchor: 'source' as const, aim: true, space: 'local' as const };
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  ...at, loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, ...o,
});
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
const CARRIER = 0.034;

type P2 = [number, number];
/** Arcs: [burst time, P1, P2] in metres, +x forward along the firing line, +y up. */
const ARCS: [number, P2, P2][] = [
  [0.01, [0.36, 0.32], [0.74, 0.28]],
  [0.01, [0.42, -0.26], [0.52, -0.64]],
  [0.01, [-0.04, 0.4], [0.3, 0.66]],
  [0.06, [0.46, 0.1], [0.6, 0.46]],
  [0.06, [0.24, -0.4], [0.64, -0.44]],
  [0.06, [-0.12, -0.32], [0.14, -0.62]],
];
const ARC_LIFE = 0.06;
const SEG_SPEED = 0.25;
/** Band widths (quad size; a stretched streak shows about a third of it at its thickest). */
const WIDTH = { o: 0.3, m: 0.2, c: 0.085 } as const;
/** Layout scale of the arcs. */
const K = 1.15;
const BAND_ORDER = { o: 1, m: 2, c: 3 } as const;

const arcColors = (p: Palette) => ({
  o: bandsAt([[0, p[1], 1]]),
  m: bandsAt([[0, p[2], 1]]),
  c: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

/** One stretched streak band with its particle (the thin, pointed end) at `from`, swelling back to its thick end at
 * the elbow `to`. */
const segment = (id: string, from: P2, to: P2, band: 'o' | 'm' | 'c', p: Palette, o: Partial<Emitter> = {}): Emitter => {
  const d: P2 = [(from[0] - to[0]) * K, (from[1] - to[1]) * K];
  const l = Math.hypot(d[0], d[1]);
  return em({
    id, sub: true, lifetime: ARC_LIFE, size: WIDTH[band], bursts: [{ time: 0, count: 1 }],
    velocity: [(d[0] / l) * SEG_SPEED, (d[1] / l) * SEG_SPEED, 0],
    colorOverLifetime: arcColors(p)[band],
    render: { mode: 'stretched', stretch: +((l * 1.06 - WIDTH[band] * 0.5) / SEG_SPEED).toFixed(3), texture: 'streak', blend: 'alpha',
      intensity: 1, order: BAND_ORDER[band] },
    ...o,
  });
};

/** Each arc: segment A is born at the muzzle and swells out to the elbow P1; an unseen carrier flies to the tip P2
 * and fires segment B there, swelling back to the elbow a frame later. Both are thick at the elbow and pointed at the
 * ends: a bent bolt. */
const arcs = (p: Palette): Emitter[] =>
  ARCS.flatMap(([time, p1, p2], i) => {
    const bands = ['o', 'm', 'c'] as const;
    return [
      em({
        id: `arc${i}_seed`, lifetime: CARRIER, size: 0.01, bursts: [{ time, count: 1 }],
        velocity: carry([p2[0] * K, p2[1] * K, 0], CARRIER), colorOverLifetime: HIDDEN,
        subEmitters: bands.map((b) => ({ trigger: 'death' as const, emitter: `arc${i}_b${b}` })),
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
      ...bands.map((b) => segment(`arc${i}_a${b}`, [0, 0], p1, b, p, { sub: false, bursts: [{ time, count: 1 }], lifetime: ARC_LIFE + CARRIER })),
      ...bands.map((b) => segment(`arc${i}_b${b}`, p2, p1, b, p)),
    ];
  });

/** Ball: concentric discs (outline, body, heart) popping past full size; the heart dies first. */
const BALL: [id: string, size: number, life: number, colors: (p: Palette) => Gradient][] = [
  ['ball_o', 0.9, 0.075, (p) => bandsAt([[0, p[1], 1]])],
  ['ball', 0.66, 0.08, (p) => bandsAt([[0, p[2], 1], [0.6, p[2], 0.7]])],
  ['heart', 0.34, 0.06, (p) => bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]])],
];
/** Dart: a pointed plasma blade shot forward out of the ball, three bands on one head. */
const DART: [id: string, size: number, colors: (p: Palette) => Gradient][] = [
  ['dart_o', 0.34, (p) => bandsAt([[0, p[1], 1]])],
  ['dart', 0.24, (p) => bandsAt([[0, p[3], 1], [0.55, p[2], 1]])],
  ['dart_c', 0.11, (p) => bandsAt([[0, p[4], 1]])],
];
const DART_V = 6;
const DART_LEN = 1.05;

const build = (p: Palette): Emitter[] => [
  // Low glow at the muzzle: additive, small, one beat.
  em({
    id: 'glow', lifetime: 0.09, size: 0.6, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [{ t: 0, color: p[2], a: 0.1 }, { t: 1, color: p[1], a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Plasma rings thrown forward along the firing line: thin rings on the barrel axis (seen as ellipses), outlined.
  ...([0.02, 0.06] as const).flatMap((time, i) => ([['o', 0.36, p[1], 0.74], ['', 0.34, p[2], 0.84]] as const).map(([k, size, c, inner]) => em({
    id: `ring${i}${k}`, lifetime: 0.12, size: size * (1 - i * 0.2), bursts: [{ time, count: 1 }], velocity: [4.2 - i * 1.4, 0, 0],
    rotation3d: [0, 25, 90],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
    colorOverLifetime: k ? bandsAt([[0, c, 1], [0.6, c, 0.7]]) : bandsAt([[0, p[4], 1], [0.3, c, 1], [0.7, c, 0.75]]),
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.25]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer: 1, segments: 40 }, texture: 'disc', blend: 'alpha',
      intensity: 1, cull: 'none', order: 1 },
  }))),
  ...arcs(p),
  // Crackle sparks: small stars spit forward and out, blinking away.
  em({
    id: 'sparks', maxParticles: 8, lifetime: [0.12, 0.2], size: [0.09, 0.12], speed: [2.0, 3.2],
    bursts: [{ time: 0.02, count: 4 }, { time: 0.07, count: 3 }], shape: { type: 'cone', angle: 55, radius: 0.05 },
    velocity: [2.4, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // The dart's carrier: it flies one dart length forward and fires the dart there, so the dart's tail starts at the
  // muzzle and its head leads.
  em({
    id: 'dart_seed', lifetime: CARRIER, size: 0.01, bursts: [{ time: 0, count: 1 }],
    velocity: carry([DART_LEN * 0.8, 0, 0], CARRIER), colorOverLifetime: HIDDEN,
    subEmitters: DART.map(([id]) => ({ trigger: 'death' as const, emitter: id })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  ...DART.map(([id, size, c]) => em({
    id, sub: true, lifetime: 0.075, size, bursts: [{ time: 0, count: 1 }], velocity: [DART_V, 0, 0],
    colorOverLifetime: c(p), sizeOverLifetime: [[0, 1.1], [0.5, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: +((DART_LEN - size) / DART_V).toFixed(4), texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  })),
  ...BALL.map(([id, size, life, c]) => em({
    id, lifetime: life, size, bursts: [{ time: 0, count: 1 }], velocity: [0.8, 0, 0],
    colorOverLifetime: c(p), sizeOverLifetime: [[0, 0.45], [0.3, 1.18], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  })),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
const BASE = RAMPS.lightning!;

export default defineEffect({
  id: 'muzzle/plasma',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.24,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.24 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(BASE).map((e) => (e.sub ? e : { ...e, phase: 'impact' })),
});
