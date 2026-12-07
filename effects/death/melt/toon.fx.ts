// death/melt, toon (fire, poison; basic): a unit melts away. A figure-like stand-in (a torso column and a head, each a
// dark outline band under a mid body band) glows from the feet: a hot band climbs the torso as it heats (anticipation).
// Then it softens: the head sinks into the shoulders, the torso sags and bulges, drips run down its sides and fall,
// spatter flies and a lip spreads out of its base (impact). It slumps into a puddle drawn as an outline ring (dark band +
// element band) around a lobed hot centre, with the ground showing between them, not a solid plate; the puddle steams
// (fire: light steam and embers; poison: pale gas and bubbles) and shrinks in steps to almost nothing (linger,
// dissipation). The first frames are the hottest. The stand-in is part of the preview: in a game the figure layers are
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

const BODY_LIFE = 0.8; // from the first frame until the body has slumped into the puddle
const DRIFT = 0.01; // the capsule's tiny downward drift; its stretched length is `size + speed * stretch`
/** A band standing on the ground point (head at the ground, the quad trails up): `w` wide, `h` tall at birth.
 * `grow` > 0 makes it taller over `life` (gravity speeds the drift up), < 0 shorter (gravity takes the drift to 0). */
const column = (w: number, h: number, life: number, grow = -1) => {
  const v0 = DRIFT;
  return {
    size: w, lifetime: life, velocity: [0, -v0, 0] as [number, number, number],
    gravity: grow < 0 ? -v0 / life : (DRIFT * grow) / life,
    render: { mode: 'stretched' as const, stretch: (h - w) / v0, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  };
};
/** Width over life: shiver, bulge as it sags, then sink into the puddle. */
const SPREAD: [number, number][] = [[0, 1], [0.06, 1.1], [0.12, 0.96], [0.18, 1], [0.6, 1.35], [0.75, 1.5], [0.88, 1.2], [1, 0.15]];
const HEAD_Y = 1.42;
const HEAD_LIFT = 0.05;
/** Drip carriers: [x, y, z, time] where a drip starts running down the side (lower as the body sags). */
const DRIPS: [number, number, number, number][] = [
  [-0.27, 1.05, 0.2, 0.12], [0.26, 0.95, 0.2, 0.2], [-0.33, 0.75, 0.2, 0.3], [0.34, 0.62, 0.2, 0.38], [-0.38, 0.45, 0.2, 0.48],
];

/** Puddle lobes: [direction (rad, in the ground plane), size, spawn time in the impact phase, lifetime]. */
const LOBES: [number, number, number, number][] = [
  [0.2, 0.95, 0.0, 1.05], [1.3, 0.78, 0.06, 0.95], [2.3, 0.9, 0.03, 1.1], [3.3, 0.74, 0.1, 0.9], [4.3, 0.86, 0.05, 1.0], [5.3, 0.7, 0.12, 0.85],
];
/** Arms: hands start at [x, y] and slide down and out (the arm hangs from the shoulder above its hand). */
const ARM_LIFT = 0.05;
const ARMS: [number, number, number][] = [[-0.36, 0.62, -1], [0.36, 0.62, 1]];

const build = (el: El): Emitter[] => {
  const p = muted(RAMPS[el], 0.3);
  const v = VAPOUR[el];
  const fire = el === 'fire';
  const edge = mix(p[0], p[1]);
  return [
    // The puddle under everything: six lobes that slide outward from the feet as the body slumps, so it spreads as an
    // irregular lobed pool (a glowing rim band under a darker molten body band; gaps between the lobes show the
    // ground), then each lobe shrinks away smoothly at its own pace; a small hot centre goes last.
    ...(['rim', 'fill'] as const).flatMap((kind) => LOBES.map(([ang, sz, t, life], i) => em({
      id: kind === 'rim' ? `lobe_rim_${i}` : `lobe_${i}`, phase: 'impact', lifetime: kind === 'rim' ? life : life * 0.96,
      size: kind === 'rim' ? sz * 1.16 : sz, rotation: i * 47, bursts: [{ time: t, count: 1 }], space: 'world',
      velocity: [Math.cos(ang) * 0.4, 0, Math.sin(ang) * 0.4],
      colorOverLifetime: kind === 'rim'
        ? bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 0.9], [0.8, p[2], 0.6]])
        : bandsAt([[0, p[3], 1], [0.2, p[2], 0.95], [0.6, p[1], 0.85], [0.8, p[1], 0.55]]),
      sizeOverLifetime: [[0, 0.25], [0.3, 1], [0.5, 1.04], [1, 0]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }))),
    em({
      id: 'pool_core', phase: 'impact', lifetime: 1.15, size: 0.5, rotation: 20, bursts: [{ time: 0.1, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.85], [0.85, p[2], 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 0.9], [1, 0]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The figure, one silhouette: a torso column, a head bump sunk into its top and two arms hanging off the
    // shoulders (outline bands first, then the body bands). The arms slide down and out as it droops, the head sinks
    // in, the torso sags and bulges.
    ...ARMS.map(([x, y, sx], i) => em({
      id: `arm_lift_${i}`, phase: 'anticipation', lifetime: ARM_LIFT, size: 0.01, space: 'world', velocity: carry([x, y, 0.05], ARM_LIFT),
      subEmitters: [{ trigger: 'death', emitter: `arm_back_${i}` }, { trigger: 'death', emitter: `arm_${i}` }], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    em({
      id: 'body_back', phase: 'anticipation', ...column(0.66, 1.42, BODY_LIFE),
      colorOverLifetime: bandsAt([[0, edge, 1], [0.85, edge, 0.85]]),
      sizeOverLifetime: SPREAD,
    }),
    ...ARMS.map(([, , sx], i) => em({
      id: `arm_back_${i}`, sub: true, lifetime: 0.62, size: 0.27, space: 'world', velocity: [0.22 * sx, -0.62, 0],
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, edge, 1], [0.75, edge, 0.8]]),
      sizeOverLifetime: [[0, 1], [0.5, 1.15], [1, 0.6]],
      render: { mode: 'stretched', stretch: 1.0, texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    em({
      id: 'head_lift', phase: 'anticipation', lifetime: HEAD_LIFT, size: 0.01, space: 'world', velocity: carry([0, HEAD_Y, 0], HEAD_LIFT),
      subEmitters: [{ trigger: 'death', emitter: 'head_back' }, { trigger: 'death', emitter: 'head' }], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'head_back', sub: true, lifetime: 0.36, size: 0.5, space: 'world', velocity: [0, -0.5, 0], gravity: 3.2,
      colorOverLifetime: bandsAt([[0, edge, 1]]),
      sizeOverLifetime: [[0, 1], [0.05, 1.08], [0.12, 1], [0.6, 0.85], [1, 0.25]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'body', phase: 'anticipation', ...column(0.56, 1.36, BODY_LIFE),
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.65, p[3], 1], [0.85, p[2], 1]]),
      sizeOverLifetime: SPREAD,
    }),
    ...ARMS.map(([, , sx], i) => em({
      id: `arm_${i}`, sub: true, lifetime: 0.6, size: 0.18, space: 'world', velocity: [0.22 * sx, -0.62, 0],
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.78, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [0.5, 1.15], [1, 0.6]],
      render: { mode: 'stretched', stretch: 1.0, texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    em({
      id: 'head', sub: true, lifetime: 0.42, size: 0.41, space: 'world', velocity: [0, -0.5, 0], gravity: 3.2,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.05, 1.08], [0.12, 1], [0.6, 0.85], [1, 0.3]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The hot band: glowing from the feet, it climbs the torso as it heats (grows), then sinks with it.
    em({
      id: 'body_hot', phase: 'anticipation', ...column(0.44, 0.62, 0.46, 2),
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.75, p[4], 1], [0.9, p[3], 0.8]]),
      sizeOverLifetime: [[0, 0.9], [0.5, 1.15], [0.8, 1.3], [1, 0.6]],
    }),
    // Drips: carriers put a drip on the side of the body; it runs down and falls onto the pool.
    ...DRIPS.map(([x, y, z, t], i) => em({
      id: `drip_at_${i}`, phase: 'anticipation', lifetime: 0.05, size: 0.01, space: 'world', bursts: [{ time: t, count: 1 }],
      velocity: carry([x, y, z], 0.05), subEmitters: [{ trigger: 'death', emitter: 'drip' }], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    em({
      id: 'drip', sub: true, lifetime: 0.6, size: 0.11, space: 'world', velocity: [0, -0.5, 0], gravity: 3, maxParticles: 6,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
      render: { mode: 'stretched', stretch: 0.25, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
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
