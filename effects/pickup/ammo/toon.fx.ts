// pickup/ammo, toon, physical: an ammo pickup. Loop (idle): three upright brass shells stand in a row (the middle one a
// little taller), each an outlined capsule with a copper tip and a thin light stripe. A soft flat ring breathes out
// round their base on the ground plane, a small glint twinkles on one shell tip then another, and a few brass motes
// drift up. Proc (picked up): a lobed cream pop over a brass backing puff, brass sparks spray up and fall, a flat ground ring
// snaps out and fades, three outlined chevrons rise one after another (the "ammo up" read), and a little dust puffs
// out at the base and outlives the rest. Idle tier: small, low saturation. Numbers are art, tuned by eye on the factory
// renders; none is a target.
//
// Shells are stretched `disc` capsules (spec/src/bands.ts `capsule`): every band of every shell is a sub emitter fired
// at its own invisible carrier's death (`carry`), so each band sits on the same stroke and the outline shows all round.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
/** Dust: warm, low saturation, light (it is the outro, so lower value and saturation than the brass). */
const DUST = ['#d6c6b0', '#b4a08a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2.4;
const PROC_END = 1.0;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const CARRIER_LIFE = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});

/** Scale of the whole pickup (metres per unit of the layout below). */
const S = 1.55;
/** The shells: x, bottom, top (layout units from the anchor). */
const SHELLS: [number, number, number][] = [[-0.21, -0.15, 0.27], [0, -0.15, 0.37], [0.21, -0.15, 0.27]];
const TIP = 0.13;
/** Bands, back to front: outlines (casing and the narrower tip), casing, copper tip, base rim, light stripe. Strokes
 * are [x0, y0, x1, y1] offsets from the shell's (x, bottom) and (x, top). */
type Band = { key: string; width: number; stroke: (b: number, t: number) => [number, number, number, number]; order: number };
const BANDS: Band[] = [
  { key: 'oc', width: 0.2, stroke: (b, t) => [0, b, 0, t - TIP + 0.02], order: 0 },
  { key: 'ot', width: 0.155, stroke: (_b, t) => [0, t - TIP - 0.02, 0, t], order: 0 },
  { key: 'c', width: 0.15, stroke: (b, t) => [0, b, 0, t - TIP + 0.02], order: 1 },
  { key: 't', width: 0.105, stroke: (_b, t) => [0, t - TIP - 0.02, 0, t], order: 1 },
  { key: 'r', width: 0.035, stroke: (b) => [-0.045, b + 0.045, 0.045, b + 0.045], order: 2 },
  { key: 's', width: 0.032, stroke: (b, t) => [-0.034, b + 0.1, -0.034, t - TIP - 0.05], order: 2 },
];
const DRIFT = 0.004;
const SHELL_LIFE = LOOP_END + 0.06;

const shellColors = (p: Palette): Record<string, Gradient> => ({
  oc: bandsAt([[0, p[1], 1]]),
  ot: bandsAt([[0, p[1], 1]]),
  r: bandsAt([[0, p[2], 1]]),
  c: bandsAt([[0, p[3], 1]]),
  t: bandsAt([[0, p[2], 1]]),
  s: bandsAt([[0, p[4], 1]]),
});

/** One shell band: an invisible loop carrier that flies to the band's head and fires the band there. */
const shellBand = (i: number, band: Band, p: Palette): Emitter[] => {
  const [x, b, t] = SHELLS[i]!;
  const [x0, y0, x1, y1] = band.stroke(b, t);
  const a: Vec3 = [(x + x0) * S, y0 * S, 0];
  const z: Vec3 = [(x + x1) * S, y1 * S, 0];
  const cap = capsule(a, z, band.width * S, { drift: DRIFT });
  const id = `shell${i}_${band.key}`;
  return [
    em({
      id: `${id}_seed`, phase: 'loop', loop: true, space: 'world', maxParticles: 2, lifetime: CARRIER_LIFE, size: 0.01,
      bursts: [{ time: 0, count: 1 }], velocity: carry(cap.head, CARRIER_LIFE),
      subEmitters: [{ trigger: 'death', emitter: id }], colorOverLifetime: HIDDEN,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id, sub: true, space: 'world', bursts: [{ time: 0, count: 1 }], lifetime: SHELL_LIFE, size: band.width * S, velocity: cap.velocity,
      colorOverLifetime: shellColors(p)[band.key]!,
      render: { mode: 'stretched', stretch: +cap.stretch.toFixed(4), texture: 'disc', blend: 'alpha', intensity: 1, order: band.order },
    }),
  ];
};

/** A flat ring lying on the ground plane, tipped `tilt` degrees toward the camera: an ellipse. */
const flatRing = (tilt: number, inner: number, order: number) => ({
  textureSheet: FLAT,
  rotation3d: [tilt, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer: 1, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});
/** An upward chevron: a crescent arc turned to point up and face the camera. */
const chevron = (radius: number, width: number) => ({
  textureSheet: FLAT,
  rotation3d: [90, 90, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: 120, segments: 24 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: 3,
  },
});

const CHEV_T = [0.06, 0.14, 0.22];
const CHEV_POP: [number, number][] = [[0, 0.3], [0.15, 1.2], [0.3, 1], [0.75, 0.9], [1, 0]];

const build = (p: Palette): Emitter[] => [
  // Idle under-glow: a low additive warm disc behind the shells (the idle's blurry edge), lower than the brass.
  em({
    id: 'glow', phase: 'loop', loop: true, lifetime: 1.25, size: 1.05 * S, rate: 1 / 1.2, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [{ t: 0, color: p[2], a: 0.02 }, { t: 0.5, color: p[3], a: 0.05 }, { t: 1, color: p[2], a: 0.02 }],
    sizeOverLifetime: [[0, 0.92], [0.5, 1.05], [1, 0.92]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -2 },
  }),
  // Idle ring: a soft flat ring breathes out round the base on the ground plane, two at a time, fading over its life.
  em({
    id: 'ring', phase: 'loop', loop: true, maxParticles: 3, lifetime: 1.5, size: 0.62 * S, rate: 0,
    bursts: [{ time: 0, count: 1 }, { time: LOOP_END / 2, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.85], [0.7, p[2], 0.6], [0.88, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0.55], [0.5, 0.85], [1, 1.05]], ...flatRing(14, 0.86, -1),
  }),
  // Rising brass motes, sparse and slow.
  em({
    id: 'motes', phase: 'loop', loop: true, maxParticles: 8, lifetime: [0.9, 1.2], size: [0.06, 0.08], rate: 3.3,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.32 * S }, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.55]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.75, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  ...SHELLS.flatMap((_, i) => BANDS.flatMap((band) => shellBand(i, band, p))),
  // Glint: a small four-point twinkle pops on the middle shell's tip, later on the left one (a warm backing star under
  // a cream face). Each is fired at a carrier's death on the tip.
  ...([['glint_mid', 0.5, [0, 0.3]], ['glint_left', 1.65, [-0.21, 0.2]]] as const).map(([id, time, [x, y]]) => em({
    id, phase: 'loop', loop: true, space: 'world', lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time, count: 1 }],
    velocity: carry([x * S, y * S, 0], CARRIER_LIFE), colorOverLifetime: HIDDEN,
    subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  ...([['glint_back', 0.42, p[2]], ['glint', 0.3, p[4]]] as const).map(([id, size, c]) => em({
    id, sub: true, space: 'world', maxParticles: 2, lifetime: 0.34, size, rotation: 45, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, c, 1]]),
    sizeOverLifetime: [[0, 0], [0.25, 1.15], [0.45, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  })),
  // Proc: a lobed cream pop over a darker brass backing puff, gone in three frames.
  ...([['pop_back', 1.15, bandsAt([[0, p[2], 1], [0.5, p[1], 0.9]])], ['pop', 0.9, bandsAt([[0, p[4], 1], [0.45, p[3], 1]])]] as const).map(
    ([id, size, colors]) => em({
      id, phase: 'proc', lifetime: 0.14, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: colors,
      rotation: 20, sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.25]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 5 },
    })),
  // Proc: a flat ground ring snaps out and fades over a few frames.
  em({
    id: 'snap_ring', phase: 'proc', lifetime: 0.36, size: 0.95 * S, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.7], [0.8, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.15]], ...flatRing(14, 0.9, -1),
  }),
  // Proc: dust puffs out low at the base and outlives the rest.
  em({
    id: 'dust', phase: 'proc', maxParticles: 8, lifetime: [0.6, 0.85], size: [0.28, 0.38], speed: [0.7, 1.1],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'circle', radius: 0.2 }, velocity: [0, 0.2, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.9], [0.5, DUST[1], 0.7], [0.8, DUST[1], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Proc: brass sparks spray up out of the pop and fall, stepping down in value.
  em({
    id: 'sparks', phase: 'proc', maxParticles: 14, lifetime: [0.4, 0.6], size: [0.07, 0.09], speed: [2.2, 3.2],
    bursts: [{ time: 0.02, count: 12 }], shape: { type: 'cone', angle: 50, radius: 0.1 }, velocity: [0, 2.0, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Proc: three chevrons rise one after another, each an outlined arch that pops and shrinks away.
  ...CHEV_T.flatMap((time, i) => [
    em({
      id: `chev${i}_o`, phase: 'proc', lifetime: 0.42, size: 1, bursts: [{ time, count: 1 }], velocity: [0, 2.0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[1], 0.7]]),
      sizeOverLifetime: CHEV_POP, ...chevron(0.21 * S, 0.1 * S),
    }),
    em({
      id: `chev${i}`, phase: 'proc', lifetime: 0.42, size: 1, bursts: [{ time, count: 1 }], velocity: [0, 2.0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: CHEV_POP, ...chevron(0.19 * S, 0.06 * S),
    }),
  ]),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/ammo',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYS) } },
  emitters: build(PHYS),
});
