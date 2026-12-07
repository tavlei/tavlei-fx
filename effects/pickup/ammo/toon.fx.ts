// pickup/ammo, toon, physical: an ammo pickup. Loop (idle): an olive ammo box with a brass label holds three cartridges
// (copper round tips on brass cases, the middle one standing taller), every part outlined in a darker band; the whole
// pickup hops gently and lands twice per loop. A flat ring with a dark edge breathes out round its base on the ground
// plane, a glint twinkles on a cartridge tip then another, and a few brass motes drift up in front. Proc (picked up): a lobed
// cream pop over a brass backing puff, brass sparks spray up and fall, a flat ground ring snaps out and fades, three
// chevrons rise one after another (the "ammo up" read), and a little dust puffs out at the base and outlives
// the rest. Idle tier: low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Each part (tip, case square, box square, label) is a pair of sub emitters (outline, fill) fired at an invisible
// carrier's death on the part's centre (`carry`); the fills hop with one velocity and gravity, so the pickup moves as
// one piece.
import { carry } from '../../../spec/src/bands';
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
const S = 2.3;
/** Copper bullet tips and the olive ammo box (accents outside the physical ramp, each at its own value). */
const COPPER = '#a0522d';
const OLIVE = ['#3a3c26', '#727548'] as const;
/** Idle hop: every part leaves the ground together and lands one hop later (vy = g T / 2), so a part dies where the
 * next one is born and the loop has no seam. HOP_H is the hop height in metres. */
const HOP_T = LOOP_END / 2;
const HOP_H = 0.1;
const HOP_G = (8 * HOP_H) / (HOP_T * HOP_T);
const HOP_V = (HOP_G * HOP_T) / 2;
/** Height of a part at `t` seconds into a hop. */
const hop = (t: number) => HOP_V * t - (HOP_G * t * t) / 2;

/** Part kinds: each is an outline band and a fill band on one centre. Squares are FLAT cells of `disc` (one solid
 * colour); tips and the label are discs. Tips and cases share draw orders: a disc and a square are separate batches that
 * draw in emitter order, so the tips (listed first) sit under the cases. */
type Kind = 'tip' | 'body' | 'box' | 'label';
const KIND: Record<Kind, { tex: 'square' | 'disc'; size: number; outline: number; order: number; count: number }> = {
  tip: { tex: 'disc', size: 0.15, outline: 0.04, order: 0, count: 3 },
  body: { tex: 'square', size: 0.15, outline: 0.04, order: 0, count: 6 },
  box: { tex: 'square', size: 0.2, outline: 0.045, order: 2, count: 3 },
  label: { tex: 'disc', size: 0.09, outline: 0, order: 3, count: 1 },
};
const YB = -0.06;
/** Part centres in layout units: three cartridges (round copper tip on a two-square brass case, the middle one
 * standing taller) in an olive box with a round brass label. */
const PARTS: [Kind, number, number][] = [
  ...[-0.17, 0, 0.17].flatMap((x) => {
    const dy = x === 0 ? 0.07 : 0;
    return [['tip', x, YB + 0.3 + dy], ['body', x, YB + 0.075 + dy], ['body', x, YB + 0.225 + dy]] as [Kind, number, number][];
  }),
  ...[-0.2, 0, 0.2].map((x) => ['box', x, YB + 0.05] as [Kind, number, number]),
  ['label', 0, YB + 0.05],
];

const partColors = (p: Palette): Record<string, Gradient> => ({
  tip_o: bandsAt([[0, p[1], 1]]),
  tip: bandsAt([[0, COPPER, 1]]),
  body_o: bandsAt([[0, p[1], 1]]),
  body: bandsAt([[0, p[3], 1]]),
  box_o: bandsAt([[0, OLIVE[0], 1]]),
  box: bandsAt([[0, OLIVE[1], 1]]),
  label: bandsAt([[0, p[2], 1]]),
});

/** The hopping sub emitters of one part kind (outline behind, fill in front). */
const partSubs = (kind: Kind, p: Palette): Emitter[] => {
  const k = KIND[kind];
  const bands: [string, number, number][] = k.outline > 0 ? [[`${kind}_o`, k.size + k.outline, k.order], [kind, k.size, k.order + 1]] : [[kind, k.size, k.order]];
  return bands.map(([id, size, order]) => em({
    id, sub: true, space: 'world', maxParticles: k.count + 2, bursts: [{ time: 0, count: 1 }], lifetime: HOP_T,
    size: size * S, velocity: [0, HOP_V, 0], gravity: HOP_G, colorOverLifetime: partColors(p)[id]!,
    ...(k.tex === 'square' ? { textureSheet: FLAT } : {}),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  }));
};

/** An invisible loop carrier per part: it flies to the part's centre and fires the part's bands there, once a hop. */
const carrier = ([kind, x, y]: [Kind, number, number], i: number): Emitter => em({
  id: `part${i}_seed`, phase: 'loop', loop: true, space: 'world', maxParticles: 2, lifetime: CARRIER_LIFE, size: 0.01,
  bursts: [{ time: 0, count: 1 }, { time: HOP_T, count: 1 }], velocity: carry([x * S, y * S, 0], CARRIER_LIFE),
  subEmitters: (KIND[kind].outline > 0 ? [`${kind}_o`, kind] : [kind]).map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: HIDDEN, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A flat ring lying on the ground plane, tipped `tilt` degrees toward the camera: an ellipse. */
const flatRing = (tilt: number, inner: number, order: number, outer = 1) => ({
  textureSheet: FLAT,
  rotation3d: [tilt, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});
/** An upward chevron: a crescent arc turned to point up and face the camera. */
const chevron = (radius: number, width: number) => ({
  textureSheet: FLAT,
  rotation3d: [90, 90, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: 120, segments: 24 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: 4,
  },
});

const CHEV_T = [0.06, 0.14, 0.22];
const CHEV_POP: [number, number][] = [[0, 0.3], [0.15, 1.2], [0.3, 1], [0.75, 0.9], [1, 0]];

const build = (p: Palette): Emitter[] => [
  // Idle ring: a flat ring breathes out round the base on the ground plane, two at a time, fading over its life: a dark
  // edge band under a brass band, so it holds on light ground.
  ...([['ring_o', 0.8, 1, (q: Palette) => bandsAt([[0, q[1], 1], [0.5, q[1], 0.85], [0.75, q[1], 0.55]])],
    ['ring', 0.86, 0.95, (q: Palette) => bandsAt([[0, q[3], 1], [0.4, q[2], 1], [0.75, q[2], 0.65]])]] as const)
    .map(([id, inner, outer, c], i) => em({
      id, phase: 'loop', loop: true, maxParticles: 3, lifetime: 1.5, size: 0.5 * S, rate: 0,
      bursts: [{ time: 0, count: 1 }, { time: LOOP_END / 2, count: 1 }], colorOverLifetime: c(p),
      sizeOverLifetime: [[0, 0.55], [0.5, 0.85], [1, 1.05]], ...flatRing(14, inner, i - 2, outer),
    })),
  // Rising brass motes, sparse and slow.
  em({
    id: 'motes', phase: 'loop', loop: true, maxParticles: 8, lifetime: [0.9, 1.2], size: [0.06, 0.08], rate: 3.3,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.32 * S }, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.55]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.75, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  ...PARTS.map(carrier),
  ...(['tip', 'body', 'box', 'label'] as const).flatMap((k) => partSubs(k, p)),
  // Glint: a small four-point twinkle pops on the middle shell's tip, later on the left one (a warm backing star under
  // a cream face). Each is fired at a carrier's death on the tip.
  ...([['glint_mid', 0.5, [0.02, YB + 0.36]], ['glint_left', 1.75, [-0.15, YB + 0.29]]] as const).map(([id, time, [x, y]]) => em({
    id, phase: 'loop', loop: true, space: 'world', lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time, count: 1 }],
    velocity: carry([x * S, y * S + hop((time + CARRIER_LIFE) % HOP_T), 0], CARRIER_LIFE), colorOverLifetime: HIDDEN,
    subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  ...([['glint_back', 0.5, p[2]], ['glint', 0.36, p[4]]] as const).map(([id, size, c]) => em({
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
    id: 'snap_ring', phase: 'proc', lifetime: 0.36, size: 0.62 * S, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.55, p[1], 0.85], [0.8, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.15]], ...flatRing(14, 0.8, -2),
  }),
  // Proc: dust puffs out low at the base, in front of the box, and outlives the rest.
  em({
    id: 'dust', phase: 'proc', maxParticles: 8, lifetime: [0.6, 0.85], size: [0.28, 0.38], speed: [0.7, 1.1],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'circle', radius: 0.2 }, velocity: [0, 0.2, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.9], [0.5, DUST[1], 0.7], [0.8, DUST[1], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 5 },
  }),
  // Proc: small brass spark stars spray up out of the pop and fall, stepping down in value.
  em({
    id: 'sparks', phase: 'proc', maxParticles: 14, lifetime: [0.4, 0.6], size: [0.13, 0.17], speed: [2.2, 3.2],
    bursts: [{ time: 0.02, count: 12 }], shape: { type: 'cone', angle: 50, radius: 0.1 }, velocity: [0, 2.0, 0], gravity: 5,
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Proc: three chevrons rise one after another, each an arch that pops, steps down from cream to brown and shrinks
  // away (the darker late bands hold it on light ground).
  ...CHEV_T.map((time, i) => em({
    id: `chev${i}`, phase: 'proc', lifetime: 0.42, size: 1, bursts: [{ time, count: 1 }], velocity: [0, 2.0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
    sizeOverLifetime: CHEV_POP, ...chevron(0.2 * S, 0.09 * S),
  })),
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
