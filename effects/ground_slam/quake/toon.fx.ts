import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Quake reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.6;
const ringSize = (r: number) => (2 * r) / 0.9;
/** The aftershock: once the first wave has stepped out (s, from the hold phase start, which is 0.2 s after the slam). */
const AFTER = 0.3;
/** Per wave: phase, start (s, in that phase), reach (m), lifetime (s). */
const WAVES: ['impact' | 'hold', number, number, number][] = [['impact', 0, R, 0.56], ['hold', AFTER, R * 0.72, 0.36]];
/** Crack masks (tools/textures/crack.py, reused read-only): wide rim and thin fissure on the same paths. */
const CRACK_RIM = { file: 'textures/toon/crack_rim.png' };
const CRACK_CORE = { file: 'textures/toon/crack_core.png' };
const CRACK_ROT = 47;
const crackPop: [number, number][] = [[0, 0.2], [0.06, 1.06], [0.12, 1], [1, 1]];
/** Low-poly rock chunk: a four-sided pyramid, ~0.6 m at size 1. */
const ROCK = { procedural: 'cone' as const, radiusBottom: 0.42, radiusTop: 0.04, height: 0.6, segments: 4 };
/** Ring overshoot: pops past its reach, settles back. */
const POP: [number, number][] = [[0, 0.1], [0.25, 1.07], [0.42, 0.95], [1, 1]];

/** Mixes a colour `k` of the way toward its own grey (luma): dust keeps the hue but sits below the rings. */
function grey(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Scales a colour's value by `f` (0..1). */
function shade(hex: string, f: number): string {
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
}

// ground_slam/quake, toon: a slam that shakes the ground in two tremors. Anticipation: pebbles hop on the spot and a
// ring pulls in to the point of contact. Impact: a hard white flash (banded disc with a darker rim, a six-ray star),
// the biggest shape of the effect; low-poly rock chunks are thrown up and out; a jagged crack decal (radiating crack
// lines, one opaque two-band decal) opens; a light ground wave rolls out (overshoots its reach and settles), and once
// it has stepped out a smaller, darker aftershock wave follows and pebbles hop. Big lobed dust puffs are pushed out
// to the ring edge and outlive the waves. The crack fades last, in steps. Strong camera shake. Elevated rig view.
const build = (p: Palette): Emitter[] => {
  // Dust: desaturated and darker than the rings and rocks, lighter than the crack.
  const dust = [shade(grey(p[2], 0.7), 0.7), shade(grey(p[2], 0.7), 0.52)] as const;
  return [
    // Crack decal: one opaque fissure in two flat bands (mid rim, darkest core) on the same paths. It fades last, one
    // layer at a time (core steps out, then the rim in two alpha steps), so no overlap makes an in-between tone.
    em({
      id: 'crack', phase: 'impact', lifetime: 0.98, size: 3.2, rotation: CRACK_ROT,
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.78, p[1], 0.6], [0.9, p[1], 0.3]]),
      sizeOverLifetime: crackPop,
      render: { mode: 'horizontal', texture: CRACK_RIM, blend: 'alpha', intensity: 1, order: -2 },
    }),
    em({
      id: 'crack_core', phase: 'impact', lifetime: 0.98, size: 3.2, rotation: CRACK_ROT,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.78, p[0], 0]]),
      sizeOverLifetime: crackPop,
      render: { mode: 'horizontal', texture: CRACK_CORE, blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Anticipation: a ring pulls in to the point of contact; pebbles hop on the spot.
    em({
      id: 'windup_ring', phase: 'anticipation', lifetime: 0.2, size: 2.6,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'windup_pebbles', phase: 'anticipation', lifetime: [0.16, 0.2], size: [0.12, 0.18], speed: [0.2, 0.5], maxParticles: 10,
      rotation: [0, 360], bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.9 }, space: 'world',
      velocity: [0, 1.6, 0], gravity: 16, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    // Two ground waves, one per beat: a hard dark outline ring under a ring that is the lightest, warmest value of the
    // effect after the flash. The first overshoots; the aftershock starts once the first has stepped out, so the two
    // never crowd one frame. Each steps out: two darker bands, then one alpha step (the outline drops with the first step).
    ...WAVES.flatMap(([phase, at, reach, life], i): Emitter[] => [
      em({
        id: `wave${i + 1}_back`, phase, lifetime: life, size: ringSize(reach) * 1.04, bursts: [{ time: at, count: 1 }],
        colorOverLifetime: bandsAt([[0, p[0], 1], [0.62, p[0], 0]]),
        sizeOverLifetime: i === 0 ? POP : [[0, 0.1], [0.3, 0.75], [0.6, 0.93], [1, 1]],
        render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
      }),
      em({
        id: `wave${i + 1}`, phase, lifetime: life, size: ringSize(reach), bursts: [{ time: at, count: 1 }],
        colorOverLifetime: i === 0
          ? bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.62, p[2], 1], [0.8, p[1], 0.75]])
          : bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.62, p[2], 1], [0.8, p[1], 1]]),
        sizeOverLifetime: i === 0 ? POP : [[0, 0.1], [0.3, 0.75], [0.6, 0.93], [1, 1]],
        render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
      }),
    ]),
    // Rock chunks: low-poly, thrown up and out on the slam, they tumble down, land and shrink out in steps.
    em({
      id: 'rocks', phase: 'impact', lifetime: [0.5, 0.6], size: [0.45, 0.62], speed: [2.4, 3.2], maxParticles: 10,
      rotation3d: [[0, 360], [0, 360], [0, 360]],
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 4.5, 0], gravity: 18, collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.75, 1], [0.88, 0.6], [1, 0.2]],
      render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
    }),
    em({
      id: 'rocks_dark', phase: 'impact', lifetime: [0.5, 0.6], size: [0.36, 0.5], speed: [2, 3.2], maxParticles: 10,
      rotation3d: [[0, 360], [0, 360], [0, 360]],
      bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 4, 0], gravity: 18, collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.75, 1], [0.88, 0.6], [1, 0.2]],
      render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
    }),
    // Pebbles hop out of the centre on the aftershock.
    em({
      id: 'pebbles', phase: 'hold', lifetime: [0.3, 0.38], size: [0.14, 0.2], speed: [1.5, 3], maxParticles: 24, rotation: [0, 360],
      bursts: [{ time: AFTER + 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 3, 0], gravity: 12, collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0.25 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.25, 1], [0.8, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    // Dust: big lobed puffs thrown out flat; they land at once and slide out to the ring edge, hidden until the first
    // wave is stepping out (so the busy frames stay clear), then outlive the waves and shrink out in steps.
    em({
      id: 'dust', phase: 'impact', lifetime: [0.82, 0.9], size: [0.62, 0.76], speed: [5.8, 6.4], maxParticles: 12, rotation: [0, 360],
      bursts: [{ time: 0.04, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 200,
      collision: { plane: 'ground', bounce: 0, dampen: 0.08, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, dust[0], 1], [0.5, dust[1], 1], [0.82, dust[1], 0.5]]),
      sizeOverLifetime: [[0, 0], [0.38, 0], [0.46, 1], [0.72, 1.2], [0.86, 0.85], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Flash: one hard white frame, the biggest shape of the effect.
    em({
      id: 'flash_rim', phase: 'impact', lifetime: 0.1, size: 3,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash_disc', phase: 'impact', lifetime: 0.1, size: 2,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.8, p[4], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.1, size: 3.8, rotation: [0, 30],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/quake',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  feel: {
    shake: [
      { phase: 'impact', amplitude: 0.2, frequency: 18, seconds: 0.3 },
      { phase: 'hold', amplitude: 0.12, frequency: 16, seconds: 0.45 },
    ],
    hitstop: { seconds: 0.06 },
  },
});
