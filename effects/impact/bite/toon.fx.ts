// impact/bite, toon: a basic bite. Two fat outlined fanged jaws (one shared sprite, the lower turned over) spring
// apart from the target on frame 1, then snap shut onto it: each jaw is a carrier that flies a short gravity arc and,
// where it lands, hands over to a held jaw that squashes on the clamp and shrinks out over several frames. A bright
// outlined star pops in the mouth at the clamp and a spray of chunky outlined bits flies out sideways and drops.
// Seven draw calls. Poison keeps the
// shapes and swaps the ramp. Light-background read: the jaws and bits carry a baked dark rim, the clamp star sits on a dark outline band.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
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
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Jaw flight: each jaw is one billboard of the shared jaw sprite (textures/toon/bite_jaw.png: an upper jaw with
 * three off-centre fangs and a baked outline, mid and core band; turned 180 degrees it is the lower jaw, its fangs
 * falling between the upper ones). Both start on the target, spring apart under a strong pull back (velocity against
 * gravity), and snap shut onto the target at SHUT, still moving fast. There a held jaw of the same sprite takes over:
 * it squashes on the clamp, holds, and shrinks out over several frames. */
const OPEN = 0.34;
const SHUT = 0.09;
const G = (8 * OPEN) / (SHUT * SHUT);
const V = (G * SHUT) / 2;
const JAW_TEX = { file: 'textures/toon/bite_jaw.png' } as const;
const JAW_SIZE = 1.05;

function jaw(side: 'up' | 'lo', p: Palette): Emitter[] {
  const s = side === 'up' ? 1 : -1;
  const rot: [number, number] = side === 'up' ? [0, 0] : [180, 180];
  const render = (order: number) => ({ mode: 'billboard' as const, texture: JAW_TEX, blend: 'alpha' as const, intensity: 1, order });
  return [
    em({
      id: `jaw_${side}`, phase: 'impact', lifetime: SHUT, size: JAW_SIZE, rotation: rot, velocity: [0, s * V, 0], gravity: s * G,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
      sizeOverLifetime: [[0, 0.55], [0.35, 1.05], [1, 1]],
      render: render(side === 'up' ? 2 : 1),
    }),
    em({
      id: `jaw_${side}_held`, phase: 'impact', lifetime: 0.21, size: JAW_SIZE, rotation: rot, bursts: [{ time: SHUT, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.1, 1.12], [0.3, 1], [0.5, 0.86], [1, 0.08]],
      render: render(side === 'up' ? 2 : 1),
    }),
  ];
}

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    // Bits: chunky outlined lumps (the frost puff sprite: baked dark rim, mid band, pale core) out of the clamp,
    // sideways and up, falling and shrinking out.
    em({
      id: 'bits', phase: 'impact', lifetime: [0.24, 0.3], size: [0.24, 0.32], maxParticles: 8, speed: [2, 3],
      bursts: [{ time: SHUT, count: 6 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
      velocity: [0, 1.5, 0], gravity: 10, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.12, 1.1], [0.4, 1], [0.75, 0.6], [1, 0.2]],
      render: { mode: 'billboard', texture: { file: 'textures/toon/frost_puff.png' }, blend: 'alpha', intensity: 1, order: 0 },
    }),
    ...jaw('lo', p), ...jaw('up', p),
    // Clamp flash: an outlined four-point star in the mouth where the jaws meet, the brightest value.
    em({
      id: 'clamp_back', phase: 'impact', rotation: [0, 0], lifetime: 0.12, size: 0.8, bursts: [{ time: SHUT, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.8], [1, 0.1]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
    em({
      id: 'clamp', phase: 'impact', rotation: [0, 0], lifetime: 0.11, size: 0.62, bursts: [{ time: SHUT, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.8], [1, 0.1]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/bite',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.44,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'dissipation', start: 0.14, end: 0.44 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, poison: { gradients: grads('poison') } },
  emitters: build('physical'),
});
