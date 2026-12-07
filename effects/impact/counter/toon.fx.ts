// impact/counter, toon: a damage hit that is turned back. On frame 1 a thick pointed deflect arc snaps out at the
// contact, bulging toward the attacker (left), in a dark outline band, a warm body band and a white core band (the
// brightest value); it holds still for a few frames (the freeze-frame) before it thins out. A thin broken ring flicks out around them, open on the attacker's side (left),
// and is gone by frame 5. A fan of fat sparks is thrown back at the attacker, drooping, and two small puffs on dark
// shells kick out after it. Lightning keeps the shapes and swaps the ramp (pale blue core, violet outline).
// Light-background read: every layer sits on a dark band; nothing is additive.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import type { Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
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
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], rotation: [0, 0], ...o,
  };
}

/** Pop, then hold still (the freeze-frame), then thin out. */
const FREEZE: [number, number][] = [[0, 0.6], [0.12, 1.08], [0.2, 1], [0.6, 1], [1, 0.2]];

/** A flat arc mesh stood up to face the camera; the crescent is centred on +X, so the gap opens to the left. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const arc = (id: string, radius: number, width: number, grad: Gradient): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.13, size: 1, textureSheet: FLAT, rotation: undefined, rotation3d: [90, 0, 0],
    colorOverLifetime: grad, sizeOverLifetime: [[0, 0.35], [0.4, 0.9], [1, 1.15]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius, width, arc: 250, segments: 40 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none',
    },
  });

/** The deflect: a thick pointed arc bulging toward the attacker (left), in three bands; it snaps out, holds still
 * (the freeze-frame) and thins out. */
const guard = (id: string, radius: number, width: number, deg: number, grad: Gradient): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.21, size: 1.4, textureSheet: FLAT, rotation: undefined, rotation3d: [90, 180, 0],
    colorOverLifetime: grad, sizeOverLifetime: FREEZE,
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius, width, arc: deg, segments: 32 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2,
    },
  });

/** Puffs kicked toward the attacker: [velocity, size, burst time]. */
const PUFFS: [Vec3, number, number][] = [
  [[-1.1, 0.45, 0], 0.4, 0.03],
  [[-0.9, -0.3, 0], 0.34, 0.05],
];

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    ...PUFFS.flatMap(([v, s, t], i) => [
      em({
        id: `puff${i}_shell`, phase: 'impact', lifetime: 0.3, size: s * 1.3, bursts: [{ time: t, count: 1 }], velocity: v,
        rotation: [i * 45, i * 45], colorOverLifetime: bandsAt([[0, p[0], 1]]),
        sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
        render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
      }),
      em({
        id: `puff${i}`, phase: 'impact', lifetime: 0.3, size: s, bursts: [{ time: t, count: 1 }], velocity: v,
        rotation: [i * 45, i * 45], colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
        sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
        render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
      }),
    ]),
    // Thin broken ring: outline band behind a body band, both mid values so the deflect stays the brightest.
    arc('ring_back', 0.84, 0.12, bandsAt([[0, p[0], 0.9]])),
    arc('ring', 0.81, 0.06, bandsAt([[0, p[2], 1], [0.4, p[1], 1]])),
    // Sparks thrown back at the attacker: a fat fan to the left, drooping.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.2, 0.28], size: [0.2, 0.24], speed: [1, 2], maxParticles: 14,
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'circle', radius: 0.1 }, space: 'world', rotation: undefined,
      velocity: [-4.5, 1.2, 0], gravity: 8,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Crescent bands span inward from their radius, so the outline is wider and reaches further out.
    guard('guard_ink', 0.5, 0.42, 166, bandsAt([[0, p[0], 1]])),
    guard('guard', 0.44, 0.3, 150, bandsAt([[0, p[3], 1], [0.4, p[2], 1]])),
    guard('guard_core', 0.36, 0.14, 128, bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]])),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/counter',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.45,
  seed: 1,
  phases: [{ name: 'impact', start: 0, end: 0.45 }],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
  feel: { hitstop: { seconds: 0.08 } },
});
