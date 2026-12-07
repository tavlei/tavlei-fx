// impact/bite, toon: a basic bite. Two fat outlined fanged crescents (one shared sprite, the lower turned over) spring
// apart from the target on frame 1, then snap shut onto it: each jaw is a carrier that flies a short gravity arc and,
// where it lands, hands over to a held jaw that squashes on the clamp and shrinks out over several frames. The jaws keep
// one colour from the spring to the clamp. Behind them a jagged, uneven bite burst (the brightest value) flares past
// their edges, and five bold outlined teardrops fly out sideways and drop, tails behind them, shrinking out.
// Four draw calls. Poison keeps the shapes and swaps the ramp. Light-background read: jaws, burst and drops all carry a
// baked dark rim. Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** The arc is timed to close one 60 Hz step after SHUT: stepped integration (velocity first) closes it a step early,
 * so the jaws meet at SHUT instead of crossing over each other just before it. */
const ARC = SHUT + 1 / 60;
const G = (8 * OPEN) / (ARC * ARC);
const V = (G * ARC) / 2;
const JAW_TEX = { file: 'textures/toon/bite_jaw.png' } as const;
const JAW_SIZE = 1.05;

function jaw(side: 'up' | 'lo', p: Palette): Emitter[] {
  const s = side === 'up' ? 1 : -1;
  const rot: [number, number] = side === 'up' ? [0, 0] : [180, 180];
  const render = (order: number) => ({ mode: 'billboard' as const, texture: JAW_TEX, blend: 'alpha' as const, intensity: 1, order });
  return [
    em({
      id: `jaw_${side}`, phase: 'impact', lifetime: SHUT, size: JAW_SIZE, rotation: rot, velocity: [0, s * V, 0], gravity: s * G,
      colorOverLifetime: bandsAt([[0, p[3], 1]]),
      sizeOverLifetime: [[0, 0.55], [0.35, 1.05], [1, 1]],
      render: render(side === 'up' ? 3 : 2),
    }),
    em({
      id: `jaw_${side}_held`, phase: 'impact', lifetime: 0.21, size: JAW_SIZE, rotation: rot, bursts: [{ time: SHUT, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.1, 1.12], [0.3, 1], [0.5, 0.86], [1, 0.08]],
      render: render(side === 'up' ? 3 : 2),
    }),
  ];
}

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    // Drops: five bold teardrops (textures/toon/bite_drop.png: round head ahead, pointed tail behind, baked dark rim,
    // mid band and pale core), stretched along their flight out of the clamp, sideways and up, falling and shrinking out.
    em({
      id: 'drops', phase: 'impact', lifetime: [0.26, 0.32], size: [0.32, 0.4], maxParticles: 6, speed: [3.8, 4.6],
      bursts: [{ time: SHUT, count: 5 }], shape: { type: 'circle', radius: 0.08 }, space: 'world',
      velocity: [0, 1.6, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.12, 1.1], [0.45, 1], [0.8, 0.65], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.02, texture: { file: 'textures/toon/bite_drop.png' }, blend: 'alpha', intensity: 1, order: 0 },
    }),
    // Bite burst: a jagged nine-point flash (textures/toon/bite_burst.png; its flat dark middle sits behind the jaws as
    // the dark of the mouth and hides the drops until they fly clear), behind the jaws and larger than them, so its points spill past the jaw edges; the brightest value, shrinking out over three frames.
    em({
      id: 'burst', phase: 'impact', rotation: [17, 17], lifetime: 0.13, size: 1.6, bursts: [{ time: SHUT, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.2, 1.15], [0.55, 0.9], [1, 0.3]],
      render: { mode: 'billboard', texture: { file: 'textures/toon/bite_burst.png' }, blend: 'alpha', intensity: 1, order: 1 },
    }),
    ...jaw('lo', p), ...jaw('up', p),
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
