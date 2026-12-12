// death/melt, toon (fire, poison; basic): a unit melts away. A humanoid stand-in built as one overlapping silhouette
// (legs, a torso, shoulders, arms hugging the torso and a head sunk into the shoulders; one dark outline under one body
// band of a single colour, so no inner seams) flares hot (anticipation). Then it sinks steadily into one mound: every
// part only goes down, the head drops into the shoulders, the arms run down and in to melt into the torso, drips run
// down its sides and spatter flies (impact), while a lobed puddle with a hot near-white edge grows out from its feet. The body ends
// as lumps in the pool and steps out; the puddle steams (fire: light steam and embers; poison: pale gas and bubbles)
// and shrinks away last (linger, dissipation). The stand-in is part of the preview: in a game the figure layers are
// the fallback when the unit has no melt shader of its own. Basic tier: small, low saturation. Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
const RAMPS = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
} as const satisfies Record<string, Palette>;
type El = keyof typeof RAMPS;
/** Steam / gas per element: light, mid, dark (low saturation). */
const VAPOUR: Record<El, readonly [string, string, string]> = {
  fire: ['#cfc6bf', '#9a8f88', '#5e5450'],
  poison: ['#c4d6a8', '#90a878', '#5a6e48'],
};

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;
/** Halfway between two colours (the body outline: darker than the body, never near-black). */
const mix = (a: string, b: string): string =>
  '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const DRIFT = 0.01; // the capsule's tiny downward drift; its stretched length is `size + speed * stretch`
/** Figure parts. `at`: where the carrier puts it; `w`: width; `v`, `g`: its sink (gravity < 0 slows the sink to a
 * stop, so a stretched part also gets shorter); `stretch`: a stretched part's length factor (length = w + speed x
 * stretch, the quad trails back from its point against `v`); `spread`: width at the end; `heat`: when it flares hot
 * (share of its life). Legs stand on the ground, the torso hangs up from the hips, the arms up from the hands. */
type Part = { id: string; at: [number, number, number]; w: number; v: [number, number, number]; g?: number; stretch?: number; spread: number; heat: number };
const PART_LIFT = 0.05;
const PART_LIFE = 0.95;
const OUTLINE = 0.09;
/** A steady sink of `d` over the part's life that slows to `r` of its start speed: [velocity y, gravity]. */
const sink = (d: number, r = 0.6): [number, number] => {
  const v0 = d / ((PART_LIFE * (1 + r)) / 2);
  return [-v0, -((1 - r) * v0) / PART_LIFE];
};
const PARTS: Part[] = [
  ...([-1, 1] as const).map((sx): Part => ({ id: `leg_${sx > 0 ? 'r' : 'l'}`, at: [0.1 * sx, 0, 0], w: 0.22, v: [0, -DRIFT, 0], g: -DRIFT / PART_LIFE, stretch: 0.44 / DRIFT, spread: 1.8, heat: 0.08 })),
  { id: 'torso', at: [0, 0.5, 0.01], w: 0.5, v: [0, sink(0.62)[0], 0], g: sink(0.62)[1], stretch: 0.32, spread: 1.25, heat: 0.08 },
  ...([-1, 1] as const).map((sx): Part => ({ id: `shoulder_${sx > 0 ? 'r' : 'l'}`, at: [0.17 * sx, 1.18, 0.02], w: 0.34, v: [-0.08 * sx, sink(1.12)[0], 0], g: sink(1.12)[1], spread: 1.05, heat: 0.08 })),
  ...([-1, 1] as const).map((sx): Part => ({ id: `arm_${sx > 0 ? 'r' : 'l'}`, at: [0.31 * sx, 0.62, 0.03], w: 0.15, v: [-0.12 * sx, sink(0.85)[0], 0], g: sink(0.85)[1], stretch: 0.3, spread: 0.6, heat: 0.08 })),
  { id: 'head', at: [0, 1.58, 0.02], w: 0.34, v: [0, sink(1.6)[0], 0], g: sink(1.6)[1], spread: 0.9, heat: 0.08 },
];
/** Drip carriers: [x, y, z, time in the impact phase] where a drip starts running down the side (lower as the body
 * sags). */
const DRIPS: [number, number, number, number][] = [
  [-0.22, 0.85, 0.2, 0.0], [0.23, 0.74, 0.2, 0.06], [-0.25, 0.6, 0.2, 0.14], [0.26, 0.46, 0.2, 0.22], [-0.27, 0.36, 0.2, 0.3],
];

/** Puddle lobes: [unit XZ direction, size, spawn time in the impact phase, lifetime]. */
const LOBES: [[number, number], number, number, number][] = [
  [[0.9800665778412416, 0.19866933079506122], 0.95, 0, 1.05], // 0.2 rad
  [[0.26749882862458735, 0.963558185417193], 0.78, 0.06, 0.95], // 1.3 rad
  [[-0.6662760212798241, 0.7457052121767203], 0.9, 0.03, 1.1], // 2.3 rad
  [[-0.9874797699088649, -0.1577456941432482], 0.74, 0.1, 0.9], // 3.3 rad
  [[-0.40079917207997545, -0.9161659367494549], 0.86, 0.05, 1], // 4.3 rad
  [[0.5543743361791608, -0.8322674422239013], 0.7, 0.12, 0.85], // 5.3 rad
];
const build = (el: El): Emitter[] => {
  const p = muted(RAMPS[el], 0.3);
  const v = VAPOUR[el];
  const fire = el === 'fire';
  const edge = mix(p[0], p[1]);
  return [
    // The puddle under everything: six lobes that slide outward from the feet as the body slumps, so it spreads as an
    // irregular lobed pool (a glowing rim band under a darker molten body band; gaps between the lobes show the
    // ground), then each lobe shrinks away smoothly at its own pace; a small hot centre goes last.
    ...(['shell', 'rim', 'fill'] as const).flatMap((kind) => LOBES.map(([[x, z], sz, t, life], i) => em({
      id: kind === 'shell' ? `lobe_shell_${i}` : kind === 'rim' ? `lobe_rim_${i}` : `lobe_${i}`, phase: 'impact',
      lifetime: life * 1.25,
      size: sz * (kind === 'shell' ? 1.26 : kind === 'rim' ? 1.18 : 1), rotation: i * 47, bursts: [{ time: t, count: 1 }], space: 'world',
      velocity: [x * 0.4, 0, z * 0.4],
      colorOverLifetime: kind === 'shell'
        ? bandsAt([[0, edge, 1], [0.8, edge, 0.6]])
        : kind === 'rim'
          ? bandsAt([[0, p[4], 1], [0.72, p[4], 1], [0.82, p[3], 0.9]])
          : bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1], [0.82, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.25], [0.35, 1], [0.7, 1.15], [1, 0]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: kind === 'shell' ? -2 : -1 },
    }))),
    em({
      id: 'pool_core', phase: 'impact', lifetime: 1.15, size: 0.5, rotation: 20, bursts: [{ time: 0.1, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[2], 0.85], [0.85, p[2], 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 0.9], [1, 0]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The figure: a humanoid stand-in built from parts (two legs, a torso, two shoulders, two arms and a round head
    // over a neck gap). Hidden carriers place each part; all outline bands draw first, then all body bands, so the
    // parts read as one silhouette. Heat climbs from the feet (each part flares hot a little later than the one below);
    // the collapse is monotonic: every part only sinks and spreads, the head drops into the shoulders, the arms slide
    // down and out, and the parts step out in alpha as the puddle takes over.
    ...PARTS.map((q) => em({
      id: `${q.id}_at`, phase: 'anticipation', lifetime: PART_LIFT, size: 0.01, space: 'world', velocity: carry(q.at, PART_LIFT),
      subEmitters: [{ trigger: 'death', emitter: `${q.id}_back` }, { trigger: 'death', emitter: q.id }], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    ...(['back', 'fill'] as const).flatMap((kind) => PARTS.map((q) => {
      const w = kind === 'back' ? q.w + OUTLINE : q.w;
      const d = q.heat;
      return em({
        id: kind === 'back' ? `${q.id}_back` : q.id, sub: true, lifetime: PART_LIFE, size: w, space: 'world',
        velocity: q.v, gravity: q.g ?? 0,
        colorOverLifetime: kind === 'back'
          ? bandsAt([[0, edge, 1], [0.94, edge, 0]])
          : bandsAt([[0, p[2], 1], [d, p[3], 1], [d + 0.3, p[2], 1], [0.94, p[2], 0]]),
        sizeOverLifetime: [[0, 1], [0.78, q.spread], [1, q.spread * 0.55]],
        // Fixed draw order (all outlines, then all bodies) instead of depth sorting, so no outline crosses a body.
        render: q.stretch === undefined
          ? { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: kind === 'back' ? 0 : 1 }
          : { mode: 'stretched', stretch: q.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: kind === 'back' ? 0 : 1 },
      });
    })),
    // Drips: carriers put a drip on the side of the body; it runs down and falls onto the pool.
    ...DRIPS.map(([x, y, z, t], i) => em({
      id: `drip_at_${i}`, phase: 'impact', lifetime: 0.05, size: 0.01, space: 'world', bursts: [{ time: t, count: 1 }],
      velocity: carry([x, y, z], 0.05), subEmitters: [{ trigger: 'death', emitter: 'drip' }], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    em({
      id: 'drip', sub: true, lifetime: 0.6, size: 0.14, space: 'world', velocity: [0, -0.5, 0], gravity: 3, maxParticles: 6,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
      render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // Molten drips spatter off the slumping body and fall back onto the pool.
    em({
      id: 'drips', phase: 'impact', loop: true, rate: 16, bursts: [{ time: 0, count: 3 }], lifetime: [0.3, 0.42],
      size: [0.12, 0.16], speed: [0.6, 1.1], maxParticles: 12, shape: { type: 'sphere', radius: 0.2 }, space: 'world',
      velocity: [0, 1.6, 0], gravity: 8, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Steam / gas off the puddle: the last layer to go.
    em({
      id: 'steam', phase: 'linger', loop: true, rate: 7, bursts: [{ time: 0, count: 2 }], lifetime: [0.55, 0.7], size: [0.26, 0.36],
      speed: [0.05, 0.15], rotation: [0, 360], maxParticles: 8, shape: { type: 'sphere', radius: 0.35 }, space: 'world',
      velocity: [0, 0.9, 0],
      colorOverLifetime: bandsAt([[0, v[0], 0.7], [0.4, v[0], 0.4], [0.7, v[0], 0.15]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Element flavour: embers wink up (fire) / bubbles swell and pop on the pool (poison).
    em({
      id: 'embers', phase: 'linger', loop: true, rate: 9, bursts: [{ time: 0, count: 2 }], lifetime: [0.35, 0.5], size: [0.07, 0.1],
      speed: [0.1, 0.3], rotation: [-30, 30], maxParticles: 8, shape: { type: 'sphere', radius: 0.35 }, space: 'world',
      velocity: [0, 1.6, 0],
      colorOverLifetime: fire ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]) : hidden,
      sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'bubbles', phase: 'linger', loop: true, rate: 8, bursts: [{ time: 0, count: 2 }], lifetime: [0.25, 0.35], size: [0.13, 0.2],
      maxParticles: 6, shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.15, 0],
      colorOverLifetime: fire ? hidden : bandsAt([[0, p[1], 1], [0.3, p[3], 1], [0.75, p[4], 1], [0.82, p[4], 0.4]]),
      sizeOverLifetime: [[0, 0.3], [0.75, 1], [0.8, 1.35], [1, 1.45]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'death/melt',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'impact', start: 0.15, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.05 },
    { name: 'dissipation', start: 1.05, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads('fire') }, poison: { gradients: grads('poison') } },
  emitters: build('fire'),
  rigView: 'elevated',
});
