// status/confusion, toon, arcane: a dazed unit. Loop: stars ride a tilted ring over the head. Seen from the side the
// orbit is two arcs: the near half dips toward the camera (a star rides it left to right, swelling in the middle as it
// comes close, a pale ribbon tail behind it) and the far half bows up behind the head (smaller, darker stars riding
// right to left, drawn under the near half). Riders leave on an even beat that divides the loop, so the ring is the
// same at the seam. A few tiny motes drop off the ring. Each rider is a hard star on a violet outline star, a near-white
// centre on the near ones; ribbons have a violet outline ribbon under them, so the ring reads on light ground. Proc
// (confusion starts or is re-applied): a swirl pop over the head: crescents fling out in a spiral, a near-white six-ray
// flash and lilac puffs. Outro: the riders stop, two stars spin off and fall, a lilac puff.
// Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];
/** Low-saturation lilac for the puffs (basic tier). */
const MIST = ['#e9ddf6', '#c4b0e2', '#9d86c8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => [{ t: 0, color: c, a: 0 }, { t: 1, color: c, a: 0 }];

const LOOP_END = 1.8;
const END = 2.5;
/** Orbit over the head, relative to the body centre (source): height, half width, near dip, far bow. */
const HEAD = 0.8;
const R = 0.58;
const DIP = 0.2;
const BOW = 0.15;
/** Half orbit time; riders leave every BEAT s (LOOP_END / BEAT is whole, so the loop seam matches). */
const HALF = 0.72;
const BEAT = 0.36;
const CARRY = 0.05;
const beats = (offset: number) =>
  Array.from({ length: Math.round(LOOP_END / BEAT) }, (_, i) => ({ time: +(offset + i * BEAT).toFixed(3), count: 1 }));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** Near arc: from the left end, down toward the camera and back up at the right end (upward pull). */
const NEAR = { velocity: [(2 * R) / HALF, (-4 * DIP) / HALF, 0] as [number, number, number], gravity: (-8 * DIP) / HALF ** 2 };
/** Far arc: from the right end, up behind the head and down at the left end. */
const FAR = { velocity: [(-2 * R) / HALF, (4 * BOW) / HALF, 0] as [number, number, number], gravity: (8 * BOW) / HALF ** 2 };

/** Near riders swell in the middle of the arc (closest to the camera) and shrink at the ends where they turn away. */
const NEAR_SIZE: [number, number][] = [[0, 0.5], [0.12, 0.8], [0.5, 1.12], [0.88, 0.8], [1, 0.45]];
const FAR_SIZE: [number, number][] = [[0, 0.45], [0.15, 0.62], [0.5, 0.72], [0.85, 0.62], [1, 0.45]];
const TRAIL_W: [number, number][] = [[0, 0.5], [0.3, 0.42], [1, 0.08]];

const build = (p: Palette): Emitter[] => {
  const rider = (id: string, size: number, arc: typeof NEAR, curve: [number, number][], g: Gradient, order: number, texture: 'star' | 'disc', rot: [number, number] = [-20, 20]): Emitter =>
    em({ id, sub: true, lifetime: HALF, size, bursts: [{ time: 0, count: 1 }], rotation: rot, ...arc, sizeOverLifetime: curve, colorOverLifetime: g,
      render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order } });
  const ribbon = (id: string, size: number, arc: typeof NEAR, curve: [number, number][], g: Gradient, order: number, len: number): Emitter =>
    em({ id, sub: true, lifetime: HALF, size, bursts: [{ time: 0, count: 1 }], ...arc, sizeOverLifetime: curve, colorOverLifetime: g,
      trail: { lifetime: len, width: TRAIL_W, colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order } });
  return [
    // ---- Far half of the ring (order -1: under the near half).
    em({
      id: 'far_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, bursts: beats(BEAT / 2),
      velocity: carry([R, HEAD, 0], CARRY), colorOverLifetime: hidden(p[1]),
      subEmitters: ['far_tail', 'far_ol', 'far'].map((e) => ({ trigger: 'death' as const, emitter: e })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    ribbon('far_tail', 0.3, FAR, FAR_SIZE, bandsAt([[0, p[1], 0.9]]), -1, 0.55),
    rider('far_ol', 0.38, FAR, FAR_SIZE, bandsAt([[0, p[1], 1]]), -1, 'star'),
    rider('far', 0.28, FAR, FAR_SIZE, bandsAt([[0, p[2], 1], [0.5, p[3], 1]]), -1, 'star'),
    // ---- Near half: outline ribbon, pale ribbon, outline star, star, near-white centre.
    em({
      id: 'near_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, bursts: beats(0),
      velocity: carry([-R, HEAD, 0], CARRY), colorOverLifetime: hidden(p[1]),
      subEmitters: ['near_tail_ol', 'near_tail', 'near_ol', 'near', 'near_core'].map((e) => ({ trigger: 'death' as const, emitter: e })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    ribbon('near_tail_ol', 0.44, NEAR, NEAR_SIZE, bandsAt([[0, p[1], 1]]), 0, 0.6),
    ribbon('near_tail', 0.3, NEAR, NEAR_SIZE, bandsAt([[0, p[3], 1]]), 0, 0.55),
    rider('near_ol', 0.46, NEAR, NEAR_SIZE, bandsAt([[0, p[1], 1]]), 1, 'star'),
    rider('near', 0.35, NEAR, NEAR_SIZE, bandsAt([[0, p[3], 1]]), 1, 'star'),
    rider('near_core', 0.11, NEAR, NEAR_SIZE, bandsAt([[0, p[4], 1]]), 1, 'disc'),
    // ---- Motes: tiny stars drop off the ring now and then (residue).
    em({
      id: 'mote_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, bursts: beats(0.18),
      velocity: carry([0, HEAD, 0], CARRY), colorOverLifetime: hidden(p[1]),
      subEmitters: [{ trigger: 'death', emitter: 'motes' }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'motes', sub: true, lifetime: [0.35, 0.5], size: [0.07, 0.09], speed: [0.2, 0.5], maxParticles: 8,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: R * 0.9 }, gravity: 1.2, rotation: [-30, 30],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.35, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Proc: the swirl pop over the head.
    em({
      id: 'pop_carrier', phase: 'proc', lifetime: CARRY, size: 0.01, bursts: [{ time: 0, count: 1 }],
      velocity: carry([0, HEAD, 0], CARRY), colorOverLifetime: hidden(p[1]),
      subEmitters: ['pop_puff', 'pop_swirl', 'pop_flash_ol', 'pop_flash'].map((e) => ({ trigger: 'death' as const, emitter: e })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'pop_puff', sub: true, lifetime: [0.45, 0.55], size: [0.26, 0.32], speed: [0.5, 0.8], maxParticles: 6,
      bursts: [{ time: 0, count: 5 }], shape: { type: 'circle', radius: 0.15 }, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, MIST[0], 0.95], [0.3, MIST[1], 0.85], [0.7, MIST[2], 0.6]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 1], [1, 0.2]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
    }),
    em({
      id: 'pop_swirl', sub: true, lifetime: 0.36, size: 0.32, speed: 2.4, maxParticles: 6, bursts: [{ time: 0, count: 6 }],
      shape: { type: 'circle', radius: 0.08 }, gravity: -1.5,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.6, 0.9], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'pop_flash_ol', sub: true, lifetime: 0.16, size: 1.35, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 12,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 0.9]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'pop_flash', sub: true, lifetime: 0.16, size: 1.1, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 12,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // ---- Outro: the ring breaks; two stars spin off and fall, a lilac puff where it was.
    em({
      id: 'off_carrier', phase: 'outro', lifetime: CARRY, size: 0.01, bursts: [{ time: 0.05, count: 1 }],
      velocity: carry([0, HEAD, 0], CARRY), colorOverLifetime: hidden(p[1]),
      subEmitters: ['off_puff', 'off_ol', 'off'].map((e) => ({ trigger: 'death' as const, emitter: e })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'off_puff', sub: true, lifetime: [0.5, 0.6], size: [0.22, 0.28], speed: [0.3, 0.5], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'circle', radius: 0.2 }, rotation: [0, 360], velocity: [0, 0.3, 0],
      colorOverLifetime: bandsAt([[0, MIST[1], 0.6], [0.5, MIST[2], 0.4]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1], [0.75, 1.1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
    }),
    em({
      id: 'off_ol', sub: true, lifetime: 0.5, size: 0.26, speed: 1.6, maxParticles: 2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'circle', radius: R }, gravity: 5, rotation: [-40, 40], velocity: [0, 1.2, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'off', sub: true, lifetime: 0.5, size: 0.19, speed: 1.6, maxParticles: 2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'circle', radius: R }, gravity: 5, rotation: [-40, 40], velocity: [0, 1.2, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 0.8]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/confusion',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: grads(ARCANE) } },
  materials: {
    // Flat lobed puffs; `soft` fades them where they cut into the unit's body.
    mist: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters: build(ARCANE),
});
