// impact/backstab, toon: a damage hit from behind. On frame 1 a sharp outlined six-ray flash pops at the target's back
// with a near-white core, and a thin diagonal streak (a capsule in three bands: dark outline, saturated body, pale
// core; the exit half longer) cuts through it and thins out. A short fan of sparks flicks out sideways, and three lobed
// puffs with a mid-value body on a dark outline shell bloom out of the wound, drift up and shrink out, last to go. Dark
// keeps the shapes and swaps the ramp (violet puffs on a black-violet shell). Light-background read: the flash, streak
// and puffs all sit on dark outline bands; the puff bodies stay below the flash in value; nothing is additive.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { capsule, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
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

/** The streak: a diagonal stroke through the target (the blade going in from the upper left and out low right), in
 * three concentric capsule bands (spec/src/bands.ts). It is two halves that both start on the target, so the whole line
 * is there on frame 1; the exit half is longer than the entry half, so the stroke never makes a symmetric cross with
 * the flash. Each drifts a little across the target while they thin out. */
const DIR: [number, number] = [0.5, 0.866];
const HALVES = { dn: 1.15, up: 0.62 };
const DRIFT = 0.9;
function streak(id: string, width: number, grad: Gradient, order: number): Emitter[] {
  return ([['dn', 1], ['up', -1]] as const).map(([tag, s]) => {
    // A stroke from the tail end to the target: the head sits on the target and the tail trails away from it.
    const len = HALVES[tag];
    const c = capsule([-s * DIR[0] * len, s * DIR[1] * len, 0], [0, 0, 0], width, { drift: DRIFT, reach: 0 });
    return em({
      id: `${id}_${tag}`, phase: 'impact', lifetime: 0.17, size: width, velocity: c.velocity, colorOverLifetime: grad,
      sizeOverLifetime: [[0, 1.25], [0.2, 1], [0.6, 0.8], [1, 0.1]],
      render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
    });
  });
}

/** Puffs: [velocity, size, burst time]. Fixed, so each shell sits exactly under its puff. */
const PUFFS: [Vec3, number, number][] = [
  [[-0.55, 0.65, 0], 0.62, 0.03],
  [[0.6, 0.45, 0], 0.54, 0.045],
  [[0.05, -0.35, 0], 0.48, 0.06],
];
function puffs(p: Palette, shell: boolean): Emitter[] {
  return PUFFS.map(([v, s, t], i) =>
    em({
      id: `puff${i}${shell ? '_shell' : ''}`, phase: 'impact', lifetime: 0.36 - i * 0.03, size: shell ? s * 1.16 : s,
      bursts: [{ time: t, count: 1 }], velocity: v, rotation: [i * 40, i * 40],
      colorOverLifetime: shell
        ? bandsAt([[0, p[0], 1]])
        : bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
      sizeOverLifetime: [[0, 0.35], [0.25, 1.05], [0.55, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: shell ? -1 : 0 },
    }),
  );
}

const FLASH_POP: [number, number][] = [[0, 0.6], [0.25, 1.2], [0.55, 0.9], [1, 0.1]];
const flash = (id: string, texture: 'flash' | 'star', size: number, life: number, grad: Gradient, rot = 17): Emitter =>
  em({
    id, phase: 'impact', lifetime: life, size, rotation: [rot, rot], colorOverLifetime: grad, sizeOverLifetime: FLASH_POP,
    render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order: 2 },
  });

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    ...puffs(p, true),
    ...puffs(p, false),
    // Sparks: a short sideways fan out of the wound, drooping.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.13, 0.2], size: [0.08, 0.11], speed: [3.4, 5], maxParticles: 10,
      bursts: [{ time: 0.01, count: 7 }], shape: { type: 'circle', radius: 0.05 }, space: 'world', velocity: [0, 1, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    ...streak('streak_ink', 0.2, bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]), 1),
    ...streak('streak', 0.13, bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]), 1),
    ...streak('streak_core', 0.055, bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), 1),
    // Flash: an outlined six-ray burst at the back of the target, the brightest value in its star core.
    flash('flash_back', 'flash', 1.45, 0.13, bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]])),
    flash('flash', 'flash', 1.2, 0.12, bandsAt([[0, p[3], 1], [0.4, p[2], 1]])),
    flash('core', 'star', 0.55, 0.1, bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), 30),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/backstab',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, dark: { gradients: grads('dark') } },
  emitters: build('physical'),
  feel: { hitstop: { seconds: 0.06 } },
});
