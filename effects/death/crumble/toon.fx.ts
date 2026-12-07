// death/crumble, toon (earth, neutral; basic): a body cracks, bursts into rock chunks and falls into a heap of dust that
// blows away. Anticipation: a stand-in rock body (stubby legs, a torso wider at the shoulders, hanging arms and a dome
// head, every part in its own dark outline shell) crouches while dark zigzag cracks run down its front in two steps,
// then swells a band lighter. Impact: the body bursts: a lobed light dust pop over a darker backing cloud, rock pyramids
// thrown out tumbling that fall, bounce and sink away, and a flat ring with a dark edge snaps out on the ground. Linger:
// a low outlined heap mounds up where the body stood. Dissipation: the heap sinks while dust puffs peel off it and blow
// away to one side; almost nothing is left. Basic tier: small, low saturation. Numbers are art, tuned by eye on the
// factory renders; none is a target.
//
// Body parts, cracks and chunk sources sit at fixed points: each is a sub emitter fired at an invisible carrier's death
// on its point (`carry`), so an outline shell and its fill share one axis.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml earth ramp, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
/** Neutral: a cool slate ramp (dark outline, mid body, thin near-white core), not pure grey. */
const SLATE: Palette = ['#22262f', '#4f5a6e', '#8a97ad', '#c9d2e0', '#f4f6fa'];
type Dust = readonly [string, string, string];
/** Dust and smoke per element: low-saturation grey-brown (grey-slate), dark rim to light, below the peak in value. */
const EARTH_DUST: Dust = ['#3b342e', '#6c6158', '#9a8e84'];
const SLATE_DUST: Dust = ['#2a2d35', '#585e6b', '#868c98'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});

const CARRIER_LIFE = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** The body bursts at this time (s); frame 3 of 12 (t 0.33) shows the burst near its biggest. */
const T_BURST = 0.24;
/** Body parts are born when their carrier dies (~0.033 s) and live past the burst by BODY_HOLD (s): the body keeps
 * about half its size for a frame while the chunks fly off, so the crumble is seen, not cut. */
const BODY_HOLD = 0.14;
const BODY_LIFE = T_BURST - 0.033 + BODY_HOLD;
/** Share of the body's life at the burst. */
const AT_BURST = (T_BURST - 0.033) / BODY_LIFE;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Crouch while the cracks run, swell, then collapse through the burst to about half and on to nothing. */
const BODY_SIZE: [number, number][] = ([[0, 1], [0.25, 1], [0.4, 0.94], [0.65, 0.95], [0.8, 1.08], [0.9, 1.06]] as [number, number][])
  .map(([t, v]): [number, number] => [t * AT_BURST, v]).concat([[AT_BURST + 0.05, 0.62], [0.8, 0.5], [1, 0.15]]);

type Mesh = { procedural: 'cone'; radiusBottom: number; radiusTop: number; height: number; segments: number } | { procedural: 'dome'; radius: number; segments: number };
/** Outline shell thickness (m); a cone's shell starts SHELL_LEAD before its base along the axis, so it caps both ends. */
const OUT = 0.045;
const SHELL_LEAD = OUT * 0.6;
const cone = (rb: number, rt: number, h: number, segments = 6): [Mesh, Mesh] => [
  { procedural: 'cone', radiusBottom: rb, radiusTop: rt, height: h, segments },
  { procedural: 'cone', radiusBottom: rb + OUT, radiusTop: rt + OUT, height: h + 2 * SHELL_LEAD, segments },
];
/** Stand-in rock body: [id, meshes, base points, z rotation (deg), fill band colour index]. Cones grow along their axis
 * from the base point; arms hang from the shoulders (rotated 180 deg plus a small flare). */
const PARTS: [string, [Mesh, Mesh], Vec3[], number, number][] = [
  ['leg', cone(0.12, 0.105, 0.34), [[-0.13, 0, 0], [0.13, 0, 0]], 0, 2],
  ['arm_l', cone(0.1, 0.075, 0.5), [[-0.36, 0.88, 0]], 168, 2],
  ['arm_r', cone(0.1, 0.075, 0.5), [[0.36, 0.88, 0]], 192, 2],
  ['torso', cone(0.24, 0.37, 0.62), [[0, 0.3, 0]], 0, 2],
  ['head', [{ procedural: 'dome', radius: 0.19, segments: 14 }, { procedural: 'dome', radius: 0.19 + OUT, segments: 14 }], [[0, 0.9, 0]], 0, 3],
];
/** Where the outline shell of a part starts: a cone's shell starts SHELL_LEAD before the base along its axis. */
const shellAt = ([x, y, z]: Vec3, rotZ: number, dome: boolean): Vec3 => {
  if (dome) return [x, y, z];
  const r = (rotZ * Math.PI) / 180;
  return [x + Math.sin(r) * SHELL_LEAD, y - Math.cos(r) * SHELL_LEAD, z];
};

/** Crack strokes on the body front, [from, to, appear time]: a zigzag down the torso with two branches, one on the head. */
const Z = 0.4;
const CRACKS: [Vec3, Vec3, number][] = [
  [[0.08, 0.86, Z], [-0.07, 0.68, Z], 0.02],
  [[-0.07, 0.68, Z], [0.06, 0.5, Z], 0.02],
  [[0.03, 1.04, 0.2], [-0.04, 0.95, 0.24], 0.1],
  [[0.06, 0.5, Z], [-0.03, 0.34, Z], 0.1],
  [[-0.07, 0.68, Z], [-0.24, 0.6, Z], 0.1],
  [[0.06, 0.5, Z], [0.22, 0.44, Z], 0.1],
];
const CRACK_W = 0.075;

/** An invisible carrier that flies to `at` and fires `subs` there at `time`. */
const carrier = (id: string, at: Vec3, time: number, subs: string[], phase = 'anticipation'): Emitter => em({
  id, phase, lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(at, CARRIER_LIFE),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: HIDDEN,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const bodyPart = (id: string, mesh: Mesh, rotZ: number, colors: Gradient, outline: boolean, n: number): Emitter => em({
  id, sub: true, lifetime: BODY_LIFE, size: 1, maxParticles: n + 1, sizeOverLifetime: BODY_SIZE, colorOverLifetime: colors,
  rotation3d: [0, 0, rotZ], textureSheet: FLAT,
  render: {
    mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1,
    cull: outline ? 'front' : 'none', ...(outline ? { order: -1 } : {}),
  },
});
const bodyEmitters = (p: Palette): Emitter[] => [
  ...PARTS.flatMap(([id, , at, rotZ]) => at.flatMap((pt, j) => [
    carrier(`${id}${j}_o_seed`, shellAt(pt, rotZ, id === 'head'), 0, [`${id}_o`]),
    carrier(`${id}${j}_seed`, pt, 0, [id]),
  ])),
  ...PARTS.map(([id, [, shell], at, rotZ]) => bodyPart(`${id}_o`, shell, rotZ, bandsAt([[0, p[0], 1]]), true, at.length)),
  ...PARTS.map(([id, [mesh], at, rotZ, c]) => bodyPart(id, mesh, rotZ, bandsAt([[0, p[c]!, 1], [0.8 * AT_BURST, p[c + 1]!, 1]]), false, at.length)),
  // Light top facet: a narrower cone over the torso's upper left, drawn over the mid ochre body.
  carrier('facet_seed', [-0.07, 0.62, 0.1], 0, ['facet']),
  { ...bodyPart('facet', { procedural: 'cone', radiusBottom: 0.14, radiusTop: 0.22, height: 0.28, segments: 6 }, 0,
    bandsAt([[0, p[3], 1], [0.8 * AT_BURST, p[4], 1]]), false, 1), render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.14, radiusTop: 0.22, height: 0.28, segments: 6 },
    texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 } },
];

/** Chunks: fixed flights [velocity, rotation, size] so a dark shell and its fill (two sub emitters, no randomness) fly,
 * fall and bounce as one piece. */
const CHUNKS: [Vec3, number, number][] = [
  [[-2.2, 2.6, 0.4], 10, 0.2], [[-1.2, 3.4, -0.5], 35, 0.16], [[-0.4, 2.2, 0.9], 60, 0.18],
  [[0.6, 3.0, -0.6], 20, 0.2], [[1.5, 2.4, 0.5], 50, 0.16], [[2.3, 2.9, 0], 75, 0.18],
];
const CHUNK_OUT = 0.07;
const chunkEmitters = (p: Palette): Emitter[] => CHUNKS.flatMap(([v, rot, size], k) => (['_o', ''] as const).map((sfx) => em({
  id: `chunk${k}${sfx}`, sub: true, lifetime: 0.75, size: sfx ? size + CHUNK_OUT : size, maxParticles: 3, velocity: v, gravity: 16,
  rotation: rot, collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0 }, textureSheet: FLAT,
  colorOverLifetime: sfx ? bandsAt([[0, p[0], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
  // No shrink to specks: the chips hold their size and end at 85% of life, before the far ones get small on screen.
  sizeOverLifetime: [[0, 1], [0.7, 1], [0.85, 0.85], [0.86, 0]],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: sfx ? 4 : 5 },
})));
const CHUNK_IDS = CHUNKS.flatMap((_, k) => [`chunk${k}_o`, `chunk${k}`]);

/** A flat ring lying on the ground, tipped toward the camera so it reads as an ellipse in the side view. */
const flatRing = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, rotation3d: [22, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});

const build = (p: Palette, d: Dust): Emitter[] => [
  // Body: outline shells, then the legs, arms, torso and head; each part lightens one band as it swells.
  ...bodyEmitters(p),
  // Cracks: glowing seams run down the front in two steps (a dark seam with a cream core that brightens) and go with
  // the body. Each width is placed by its own carrier, so both bands cover the same stroke.
  ...([['crack', CRACK_W], ['seam', CRACK_W * 0.5]] as const).flatMap(([band, w]) => [
    ...CRACKS.map(([a, b, time], i) => carrier(`${band}${i}_seed`, capsule(a, b, w).head, time, [`${band}${i}`])),
    ...CRACKS.map(([a, b, time], i) => {
      const c = capsule(a, b, w);
      return em({
        id: `${band}${i}`, sub: true, lifetime: T_BURST - time - 0.033, size: w, velocity: c.velocity,
        colorOverLifetime: band === 'crack' ? bandsAt([[0, p[0], 1]]) : bandsAt([[0, p[3], 1], [0.45, p[4], 1]]),
        sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.85, 1.15], [1, 0.4]],
        render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: band === 'crack' ? 2 : 3 },
      });
    }),
  ]),
  // Burst: a darker backing cloud of lobed puffs, then a light pop inside it (the brightest, biggest moment), centred
  // on the torso.
  carrier('burst_seed', [0, 0.6, 0], 0, ['burst_back', 'burst'], 'impact'),
  em({
    id: 'burst_back', sub: true, lifetime: [0.36, 0.46], size: [0.55, 0.75], maxParticles: 10, speed: [1.2, 2],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.35, d[1], 1], [0.7, d[0], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'burst', sub: true, lifetime: [0.3, 0.38], size: [0.55, 0.7], maxParticles: 8, speed: [0.6, 1.1],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.22 }, velocity: [0, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1], [0.8, p[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Chunks: outlined rock chips from two points on the body, thrown out on fixed flights; they fall, bounce and shrink
  // away on the ground.
  carrier('chunkA_seed', [-0.12, 0.4, 0], 0, CHUNK_IDS, 'impact'),
  carrier('chunkB_seed', [0.12, 0.85, 0], 0.02, CHUNK_IDS, 'impact'),
  ...chunkEmitters(p),
  // Ground ring: snaps out on the burst, a dark band showing on both edges of a light band, and shrinks away.
  ...([['ring_o', 0.78, 1], ['ring', 0.84, 0.95]] as const).map(([id, inner, outer], i) => em({
    id, phase: 'impact', lifetime: 0.32, size: 1.35, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: i === 0 ? bandsAt([[0, p[0], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [0.75, 1.05], [1, 0.2]], ...flatRing(inner, outer, i - 2),
  })),
  // Heap: a low mound with a dark shell mounds up where the body stood, holds, then sinks as it blows away.
  ...([['heap_o', 0.62, p[0], true], ['heap', 0.56, p[2], false]] as const).map(([id, r, c, o]) => em({
    id, phase: 'linger', lifetime: 1.1, size: 1, bursts: [{ time: 0, count: 1 }], textureSheet: FLAT,
    rotation3d: [0, 0, 0], colorOverLifetime: o ? bandsAt([[0, c, 1]]) : bandsAt([[0, p[3], 1], [0.35, c, 1]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 0.85], [0.2, 0.75], [0.5, 0.72], [0.8, 0.35], [1, 0]],
    render: {
      mode: 'mesh', mesh: { procedural: 'dome', radius: r, segments: 16 }, texture: 'disc', blend: 'alpha', intensity: 1,
      cull: 'none', ...(o ? { order: -1 } : {}),
    },
  })),
  // Blow-away: a few large grey-brown dust puffs peel off the heap and drift to one side: two flat bands (a darker
  // shadow cloud behind mid puffs), one alpha each, below the chunks in value; they shrink away rather than fade.
  ...([['blow_back', [0.6, 0.72], d[0]], ['blow', [0.46, 0.56], d[1]]] as const).map(([id, size, c]) => em({
    id, phase: 'linger', lifetime: [0.5, 0.6], size: [size[0], size[1]], maxParticles: 8,
    bursts: [0.28, 0.4, 0.52].map((time) => ({ time, count: id === 'blow' ? 2 : 1 })),
    shape: { type: 'sphere', radius: 0.3 }, velocity: [1.5, 0.45, 0], speed: [0.1, 0.3], rotation: [0, 360],
    noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
    // Over the last frames each puff shrinks to ~40% and its alpha steps down, so the smoke thins out, not cuts.
    colorOverLifetime: bandsAt([[0, c, 1], [0.7, c, 0.6], [0.85, c, 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.6, 1.1], [0.85, 0.6], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: id === 'blow' ? 0 : -1 },
  })),
  // A few grit specks lift with the wind and fall.
  em({
    id: 'grit', phase: 'linger', lifetime: [0.4, 0.55], size: [0.06, 0.09], maxParticles: 16,
    bursts: [0.3, 0.42, 0.54].map((time) => ({ time, count: 4 })),
    shape: { type: 'sphere', radius: 0.35 }, velocity: [1.8, 1.4, 0], speed: [0.2, 0.5], gravity: 4, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, d[2], 1], [0.5, d[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.75, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette, d: Dust) => Object.fromEntries(build(p, d).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'death/crumble',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_BURST },
    { name: 'impact', start: T_BURST, end: 0.4 },
    { name: 'linger', start: 0.4, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(EARTH, EARTH_DUST) }, neutral: { gradients: grads(SLATE, SLATE_DUST) } },
  emitters: build(EARTH, EARTH_DUST),
});
