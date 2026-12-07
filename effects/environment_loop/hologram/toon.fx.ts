// environment_loop/hologram, toon (lightning, neutral; idle): a small projector on the ground throws a hologram up. A dark
// slate pad with a lit lens; a flat two-band light cone opens up from the lens to a hovering ball. The ball is a toon
// volume built from offset flat discs (dark outline, body, mid, light band and a near-white highlight, so the brightest
// value sits in the lit side). Scan slices climb the cone one after another and a bright scan line sweeps down over the
// ball. On an uneven beat the projection glitches: a ghost copy jumps to one side, short tear bars shoot out sideways
// and a few crackle stars pop; the light dips and spikes with it.
// Seamless loop: one loop phase of P s. The pad, cone and ball live one period and are reborn identical; slices and the
// scan line run one at a time on beats that divide the period (each dies as the next is born, at size 0); every glitch
// ends before the period ends. Placement above the pad rides unseen carriers (spec/src/bands.ts `carry`). Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml lightning ramp, dark to light, muted a little for the idle tier. */
const LIGHTNING = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.2)) as unknown as Palette;
/** Neutral as a cool slate (a pure grey ramp reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** The projector pad, per element: pad body, pad rim. */
const PAD: Record<string, [string, string]> = { lightning: ['#22243a', '#4a4c6a'], neutral: ['#1e242e', '#4a5464'] };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const P = 2.4; // loop period
const H = 1.2; // ball centre above the pad
const R = 0.36; // ball radius
const R_LENS = 0.07; // cone radius at the lens
const R_TOP = 0.42; // ring radius at the top of the climb (rings widen as they rise: a projection fan)
const RISE_H = H - R * 0.6; // the rings climb to just under the ball
const CREEP = 0.001; // stretched bars: a very slow drift only sets the axis (length = size + speed * stretch)
/** Scan bars across the ball: height offsets from its centre. */
const BARS = [-0.42, 0, 0.42].map((k) => k * R);
const CARRY = 0.05; // carrier life; its sub emitters fire ~2 steps after birth
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
/** Glitches: [time in the loop, side (+1 right, -1 left)]. Uneven; the last ends well before the seam. */
const GLITCH: [number, 1 | -1][] = [[0.38, 1], [0.92, -1], [1.02, 1], [1.7, -1]];
const SLICE = P / 3; // a ring's climb
const SCAN = P / 2; // one scan line sweeps the ball per beat
const SWEEP = 0.45; // share of a scan beat the line takes to cross the ball

/** Ball wobble over the loop: small squash beats, the same value at both ends. */
const WOBBLE: Curve = [[0, 1], [0.15, 1.03], [0.3, 0.99], [0.5, 1.03], [0.65, 0.98], [0.85, 1.02], [1, 1]];

const HIDDEN = bandsAt([[0, '#000000', 0]]);
const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 3, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const carrier = (id: string, at: [number, number, number], bursts: { time: number; count: number }[], subs: string[]): Emitter => base({
  id, lifetime: CARRY, size: 0.01, maxParticles: 4, bursts, space: 'world', velocity: carry(at, CARRY), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const flat = (color: string, a = 1) => bandsAt([[0, color, a]]);

/** A ring's size over its climb. */
const RING_SIZE: Curve = [[0, 0.22], [0.3, 0.55], [0.85, 1], [1, 0]];
/** The rest of curve `c` from life share `age` on, stretched over a whole (shorter) life: a seed born already aged. */
const tail = (c: Curve, age: number): Curve => {
  const at = (u: number) => {
    for (let i = 1; i < c.length; i++) {
      const [u0, v0] = c[i - 1]!, [u1, v1] = c[i]!;
      if (u <= u1) return v0 + ((v1 - v0) * (u - u0)) / (u1 - u0 || 1);
    }
    return c[c.length - 1]![1];
  };
  const pts: Curve = [[0, +at(age).toFixed(4)]];
  for (const [u, v] of c) if (u > age) pts.push([+((u - age) / (1 - age)).toFixed(4), v]);
  return pts;
};

/** Circle profile of a horizontal slice through the ball as it sweeps from top to bottom over [0, SWEEP]. */
const sweepSize = (): Curve => {
  const pts: Curve = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    const y = 1 - 2 * u;
    pts.push([+(u * SWEEP).toFixed(4), +Math.sqrt(Math.max(0, 1 - y * y)).toFixed(4)]);
  }
  pts.push([1, 0]);
  return pts;
};

function build(p: Palette, pad: [string, string]): Emitter[] {
  const ball = (id: string, size: number, color: string, order: number): Emitter =>
    sub({ id, lifetime: P + 0.1, size, sizeOverLifetime: WOBBLE, colorOverLifetime: flat(color), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order } });
  const glitchAt = (side: 1 | -1) => GLITCH.filter(([, s]) => s === side).map(([time]) => ({ time, count: 1 }));
  const ghost = (side: 1 | -1): Emitter => sub({
    id: `ghost_${side > 0 ? 'r' : 'l'}`, lifetime: 0.16, size: R * 2, maxParticles: 2,
    colorOverLifetime: bandsAt([[0, p[3], 0.75], [0.5, p[2], 0.6]]), sizeOverLifetime: [[0, 1.05], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  });
  const tear = (side: 1 | -1): Emitter => sub({
    id: `tear_${side > 0 ? 'r' : 'l'}`, lifetime: [0.14, 0.18], size: [0.05, 0.07], maxParticles: 8,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: R * 0.7 }, velocity: [side * 2.4, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.12, texture: SOLID, blend: 'alpha', intensity: 1, order: 3 },
  });
  const sparks = (side: 1 | -1): Emitter => sub({
    id: `sparks_${side > 0 ? 'r' : 'l'}`, lifetime: [0.28, 0.36], size: [0.08, 0.11], speed: [0.6, 1.1], maxParticles: 8,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: R * 0.8 }, rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  });
  return [
    // The projector pad on the ground: dark rim, body, then the lit lens the cone comes out of.
    base({ id: 'pad_rim', lifetime: P + 0.02, size: 0.56, colorOverLifetime: flat(pad[1]), render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 } }),
    base({ id: 'pad', lifetime: P + 0.02, size: 0.48, colorOverLifetime: flat(pad[0]), render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 } }),
    base({ id: 'lens', lifetime: P + 0.02, size: 0.26, colorOverLifetime: flat(p[3]), sizeOverLifetime: WOBBLE, render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 } }),
    // The projection: hollow rings climbing from the lens to the ball, three at a time, widening; each grows out of the lens and
    // shrinks away under the ball (a dark ring under a light one, so they read on light ground too).
    ...([['ring_out', p[1], 0.9, 1.12], ['ring', p[3], 1, 1]] as const).flatMap(([id, color, a, k]) => {
      const ring = (rid: string, age: number): Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> => ({
        id: rid, lifetime: SLICE * (1 - age), size: R_TOP * 2 * k, velocity: [0, RISE_H / SLICE, 0],
        colorOverLifetime: flat(color, a), sizeOverLifetime: tail(RING_SIZE, age),
        render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: id === 'ring_out' ? -1 : 0 },
      });
      return [
        base({ ...ring(id, 0), maxParticles: 6, space: 'world', bursts: Array.from({ length: 9 }, (_, i) => ({ time: +((i * SLICE) / 3).toFixed(4), count: 1 })) }),
        // Seeds: at the very first frame two rings are already part way up, as in every later cycle (FXIR has no prewarm).
        ...[1, 2].flatMap((j) => [
          { ...carrier(`${id}_seed${j}`, [0, (RISE_H * j) / 3, 0], [{ time: 0, count: 1 }], [`${id}_aged${j}`]), loop: false },
          sub(ring(`${id}_aged${j}`, j / 3)),
        ]),
      ];
    }),
    // A faint light column inside the rings.
    base({
      id: 'column', lifetime: P + 0.02, size: 1, colorOverLifetime: flat(p[2], 0.12),
      render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: R_LENS, radiusTop: R_TOP * 0.75, height: RISE_H, segments: 32 }, texture: SOLID, blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The ball: outline, body, then lighter bands stepped toward the upper left (a lit volume, not rings).
    carrier('lift', [0, H, 0], [{ time: 0, count: 1 }], ['ball_out', 'ball_body']),
    carrier('lift_mid', [-0.06, H + 0.067, 0], [{ time: 0, count: 1 }], ['ball_mid']),
    carrier('lift_light', [-0.113, H + 0.133, 0], [{ time: 0, count: 1 }], ['ball_light']),
    carrier('lift_hi', [-0.147, H + 0.187, 0], [{ time: 0, count: 1 }], ['ball_hi']),
    ball('ball_out', R * 2 + 0.06, p[0], 1),
    ball('ball_body', R * 2, p[1], 1),
    ball('ball_mid', R * 1.55, p[2], 1),
    ball('ball_light', R * 0.9, p[3], 1),
    ball('ball_hi', R * 0.32, p[4], 1),
    // Scan bars: thin dark lines across the ball, the projection's raster.
    ...BARS.flatMap((dy, i) => {
      const chord = 2 * Math.sqrt(R * R - dy * dy) * 0.94;
      const w = 0.035;
      return [
        carrier(`bar_carry${i}`, [chord / 2 - w / 2, H + dy, 0], [{ time: 0, count: 1 }], [`bar${i}`]),
        sub({
          id: `bar${i}`, lifetime: P + 0.1, size: w, velocity: [CREEP, 0, 0], colorOverLifetime: flat(p[1], 0.75),
          render: { mode: 'stretched', stretch: (chord - w) / CREEP, texture: SOLID, blend: 'alpha', intensity: 1, order: 2 },
        }),
      ];
    }),
    // Scan line: a bright flat slice sweeping down over the ball, one per beat.
    carrier('scan_carry', [0, H + R, 0], [{ time: 0, count: 1 }, { time: SCAN, count: 1 }], ['scan']),
    sub({
      id: 'scan', lifetime: SCAN, size: R * 2.1, velocity: [0, (-2 * R) / (SCAN * SWEEP), 0],
      colorOverLifetime: flat(p[4], 1), sizeOverLifetime: sweepSize(),
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // Glitches: a ghost copy jumps aside, tear bars shoot out, crackle stars pop.
    carrier('glitch_r', [0.17, H, 0], glitchAt(1), ['ghost_r', 'tear_r', 'sparks_r']),
    carrier('glitch_l', [-0.17, H, 0], glitchAt(-1), ['ghost_l', 'tear_l', 'sparks_l']),
    ghost(1), ghost(-1), tear(1), tear(-1), sparks(1), sparks(-1),
  ];
}

const grads = (p: Palette, pad: [string, string]) =>
  Object.fromEntries(build(p, pad).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Light: a low cold hum that dips and spikes at every glitch; the same value at both ends of the loop. */
const lightCurve = (): [number, number][] => {
  const pts: [number, number][] = [[0, 0.7]];
  for (const [t] of GLITCH) pts.push([(t - 0.01) / P, 0.7], [t / P, 0.35], [(t + 0.05) / P, 1.2], [(t + 0.14) / P, 0.7]);
  pts.push([1, 0.7]);
  return pts.sort((a, b) => a[0] - b[0]).filter((v, i, a) => i === 0 || v[0] > a[i - 1]![0]);
};

export default defineEffect({
  id: 'environment_loop/hologram',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: grads(LIGHTNING, PAD.lightning!) },
    neutral: { gradients: grads(NEUTRAL, PAD.neutral!) },
  },
  emitters: build(LIGHTNING, PAD.lightning!),
  rigView: 'elevated',
  lights: [{ id: 'hum', anchor: 'source', phase: 'loop', color: 'element', intensity: lightCurve(), range: 1.6 }],
});
