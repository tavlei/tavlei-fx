// movement/skid, toon (earth; basic): a stop skid at the feet (attach to the unit; the body was moving along +X and
// brakes). The feet bite: a near-white star pops at the toes and a flat bow of dirt (tan, stepping down to brown) piles
// up in front of them; two scrape lines snap onto the ground behind the feet; a spray of lobed dust (a dark backing
// under lighter puffs) and a few grit chips fly forward and up, fall and settle. The scrape lines fade last. Basic tier:
// small, low, pale; never over the body. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a short fade-out instead of a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    phase: 'impact', anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Flat crescent on the ground, centred on +X (ahead of the feet). */
const arc = (radius: number, width: number, deg: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order,
});
const sprite = (texture: 'disc' | 'puff' | 'star', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Unseen carriers that fire the scrape lines behind the feet, one per foot. */
const CARRIER_LIFE = 0.05;
const LINES = [['l', 0.14], ['r', -0.14]] as const;

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    // Core: the toes bite, the one near-white beat.
    bite: bandsAt([[0, p[4], 1], [0.45, p[3], 0.9]]),
    // Residue: the dirt bow ahead of the feet, a tan band stepping down to brown.
    bow: bandsFade([[0, p[3], 1], [0.15, p[2], 1], [0.45, p[1], 0.8], [0.7, p[1], 0.5]]),
    // Body: the forward spray, a darker under-band first so it reads on a light ground too.
    spray_back: bandsAt([[0, p[1], 0.9], [0.45, p[1], 0.65], [0.75, p[1], 0.35]]),
    spray: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 0.8]]),
    grit: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[2], 0.55]]),
  };
  for (const [s] of LINES) {
    g[`seed_${s}`] = bandsAt([[0, '#ffffff', 0]]);
    g[`scrape_${s}`] = bandsFade([[0, p[2], 1], [0.3, p[1], 0.9], [0.6, p[1], 0.6]]);
  }
  return g;
};

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    // Scrape lines behind the feet: carriers slide back along the ground and lay one flat streak each.
    ...LINES.flatMap(([s, z]) => [
      em({
        id: `seed_${s}`, lifetime: CARRIER_LIFE, size: 0.01, space: 'world', velocity: carry([-0.42, 0.005, z], CARRIER_LIFE),
        colorOverLifetime: g[`seed_${s}`]!, subEmitters: [{ trigger: 'death', emitter: `scrape_${s}` }], render: sprite('disc'),
      }),
      em({
        id: `scrape_${s}`, sub: true, phase: undefined, lifetime: 0.62, size: 0.8, space: 'world', rotation: 0,
        colorOverLifetime: g[`scrape_${s}`]!, sizeOverLifetime: [[0, 0.4], [0.1, 1.1], [0.25, 1], [1, 0.9]],
        render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
      }),
    ]),
    // The dirt bow piled up in front of the feet (flat on the ground).
    ...([['bow', 0.42, 0.11, 120, -1]] as const).map(([id, r, w, deg, order]) => em({
      id, lifetime: 0.5, size: 1, textureSheet: FLAT, colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 1.1]], render: arc(r, w, deg, order),
    })),
    // The spray: lobed dust flung forward and up, then settling.
    ...([['spray_back', [0.3, 0.38], -1, [0.45, 0.58]], ['spray', [0.2, 0.26], 0, [0.38, 0.48]]] as const).map(([id, size, order, life]) => em({
      id, lifetime: life, size, maxParticles: 8, bursts: [{ time: 0.01, count: 4 }, { time: 0.05, count: 3 }],
      shape: { type: 'sphere', radius: 0.06 }, space: 'world', speed: [0.3, 0.6], velocity: [2.1, 1.1, 0], gravity: 3.5,
      rotation: [0, 360], colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.3], [0.15, 0.95], [0.6, 1.25], [1, 0]], render: sprite('puff', order),
    })),
    em({
      id: 'grit', lifetime: [0.4, 0.5], size: [0.06, 0.085], maxParticles: 6, bursts: [{ time: 0.02, count: 5 }],
      space: 'world', speed: [0.8, 1.3], velocity: [3, 2.4, 0], gravity: 10, rotation: [0, 360],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
      colorOverLifetime: g.grit!, sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: sprite('disc'),
    }),
    // Core last in its draw order (own batch on top of the dust): the toes bite.
    em({
      id: 'bite', lifetime: 0.14, size: 0.4, rotation: 15, colorOverLifetime: g.bite!,
      sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.5]], render: sprite('star'),
    }),
  ];
};

export default defineEffect({
  id: 'movement/skid',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.8,
  seed: 11,
  phases: [
    { name: 'impact', start: 0, end: 0.09 },
    { name: 'dissipation', start: 0.09, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: look(EARTH) } },
  emitters: build(EARTH),
  rigView: 'elevated',
});
