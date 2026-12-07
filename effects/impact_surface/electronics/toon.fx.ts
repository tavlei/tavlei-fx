// impact_surface/electronics, toon (physical, lightning): a shot hits a circuit board or a device casing. Impact: a
// small cold six-ray flash (dark blue back, cyan body, near-white core) pops for two frames and a burnt scorch snaps
// open under it. Crackle: short jagged arcs (dark outline, cyan body, white core) flicker up out of the hole in four
// uneven spits over the first third, each spit with a few short cyan-white sparks that fall and skitter, and tiny
// crackle stars. Square chips of green board and grey casing pop out and bounce. Linger: a thin column of dark slate
// smoke puffs (darker outline shell under a lighter body) rises from the hole, swells and shrinks away. Dissipation: the
// scorch steps down last. No orange spark fan (that is metal). Own cyan ramp for physical; the lightning element swaps
// it for its taxonomy ramp. Basic tier, elevated rig view. Numbers are art, tuned by eye on the factory renders; none
// is a target.

import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Electric cyan, dark to light: outline navy, deep teal, cyan, pale cyan, white. */
const ELECTRIC: Palette = ['#10203c', '#1c5c84', '#3cb8dc', '#a8eef8', '#f4feff'];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
/** Element-free parts: slate smoke (outline, body), scorch, board chip, casing chip. */
const REST = { smokeOut: '#262e3c', smoke: '#56647a', scorch: '#1a1e26', board: '#3f8a5c', boardDark: '#24503a', casing: '#7d8aa0', casingDark: '#4a5468' };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);

type Tex = 'disc' | 'star' | 'puff' | 'flash';
const sprite = (texture: Tex | { file: string }, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
const SOLID = { file: 'textures/toon/solid.png' } as const;
const ground = { plane: 'ground' as const, bounce: 0.4, dampen: 0.5, lifetimeLoss: 0.25 };

const DRIFT = 0.05;
/** A stretched quad keeps its head at the particle and grows back along -velocity: aim it down so the arc reaches up. */
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * DRIFT, Math.sin((deg * Math.PI) / 180) * DRIFT, 0];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

/** Arc spits; each family is one bolt shape at one tilt. Times count from the crackle (linger) phase start. */
const SPITS = [0, 0.07, 0.15, 0.23, 0.32, 0.41, 0.5];
const FAMILIES = [
  { shape: 'a', deg: -72, len: 0.95 },
  { shape: 'b', deg: -118, len: 0.82 },
  { shape: 'b', deg: -38, len: 0.72 },
] as const;

function build(L: Palette): Emitter[] {
  // Each family fires on its own subset of spits so the crackle is irregular.
  const arcs = FAMILIES.flatMap((f, i) => {
    const bursts = SPITS.filter((_, k) => (k + i) % 3 !== 2 || k === 0).map((time) => ({ time: +(time + i * 0.012).toFixed(3), count: 1 }));
    return ([['out', L[0], L[0]], ['body', L[2], L[1]], ['core', L[4], L[3]]] as const).map(([layer, hot, cool]) => em({
      id: `arc${i}_${layer}`, phase: 'linger', lifetime: 0.11, size: 0.3, maxParticles: 4, bursts,
      velocity: dir(f.deg), shape: { type: 'point' },
      colorOverLifetime: bandsAt([[0, hot, 1], [0.6, cool, 1]]),
      sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [0.6, 1], [1, 0.85]],
      render: { mode: 'stretched' as const, stretch: (f.len - 0.3) / DRIFT, texture: boltTex(f.shape, layer), blend: 'alpha' as const, intensity: 1, order: 1 },
    }));
  });
  const smokeSub = { sub: true, space: 'world' as const, maxParticles: 12, lifetime: [0.48, 0.6] as [number, number], velocity: [0, 0.9, 0] as [number, number, number], rotation: 25,
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.55, 1.12], [1, 0]] as [number, number][] };
  return [
    // Scorch: a burnt mark under everything; it steps down last.
    em({ id: 'scorch', phase: 'impact', lifetime: 1.05, size: 0.75,
      colorOverLifetime: bandsAt([[0, REST.scorch, 0.9], [0.65, REST.scorch, 0.6], [0.82, REST.scorch, 0.3]]),
      sizeOverLifetime: [[0, 0.4], [0.06, 1.12], [0.12, 1], [1, 0.9]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 } }),
    // Smoke: unseen carriers rise out of the hole one after another and leave an outlined slate puff pair each.
    em({ id: 'smoke_seed', phase: 'linger', lifetime: [0.06, 0.24], size: 0.02, speed: [0, 0.3], maxParticles: 10,
      bursts: [{ time: 0.02, count: 2 }, { time: 0.1, count: 2 }, { time: 0.19, count: 2 }, { time: 0.28, count: 1 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
      velocity: [0, 2.4, 0], colorOverLifetime: HIDDEN, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'smoke_back' }, { trigger: 'death', emitter: 'smoke' }] }),
    em({ id: 'smoke_back', ...smokeSub, size: [0.54, 0.6], colorOverLifetime: bandsAt([[0, REST.smokeOut, 1], [0.6, REST.smokeOut, 0.85]]), render: sprite('puff') }),
    em({ id: 'smoke', ...smokeSub, size: [0.42, 0.47], colorOverLifetime: bandsAt([[0, REST.smoke, 1], [0.6, REST.smoke, 0.85]]), render: sprite('puff') }),
    // Chips: square bits of green board and grey casing thrown out low; they tumble and bounce.
    em({ id: 'chips_board', phase: 'impact', lifetime: [0.5, 0.7], size: [0.07, 0.11], speed: [1.8, 2.8], maxParticles: 8,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.6, 0], gravity: 10, rotation: [0, 360],
      collision: ground, colorOverLifetime: bandsAt([[0, REST.board, 1], [0.5, REST.boardDark, 1]]), sizeOverLifetime: [[0, 1.2], [0.15, 1], [0.85, 1], [1, 0]], render: sprite(SOLID) }),
    em({ id: 'chips_casing', phase: 'impact', lifetime: [0.45, 0.65], size: [0.08, 0.12], speed: [1.6, 2.6], maxParticles: 6,
      bursts: [{ time: 0.01, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3, 0], gravity: 10, rotation: [0, 360],
      collision: ground, colorOverLifetime: bandsAt([[0, REST.casing, 1], [0.5, REST.casingDark, 1]]), sizeOverLifetime: [[0, 1.2], [0.15, 1], [0.85, 1], [1, 0]], render: sprite(SOLID) }),
    // Spit sparks: short cyan-white streaks with every arc spit; they fall and skitter on the ground.
    em({ id: 'sparks', phase: 'linger', lifetime: [0.25, 0.4], size: [0.14, 0.18], speed: [2, 3.2], maxParticles: 40,
      bursts: SPITS.map((time, k) => ({ time, count: k === 0 ? 9 : 4 })), shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      velocity: [0, 2.2, 0], gravity: 11, collision: ground,
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.3, L[3], 1], [0.65, L[2], 1]]), sizeOverLifetime: [[0, 1.1], [1, 0.4]], render: streak(0.04, 1) }),
    // Crackle stars: tiny pops round the hole between the spits.
    em({ id: 'crackle', phase: 'linger', lifetime: [0.1, 0.14], size: [0.14, 0.2], speed: [0.3, 0.8], maxParticles: 12,
      bursts: [{ time: 0.04, count: 2 }, { time: 0.13, count: 2 }, { time: 0.21, count: 2 }, { time: 0.3, count: 2 }, { time: 0.39, count: 1 }, { time: 0.48, count: 1 }], shape: { type: 'sphere', radius: 0.18 }, space: 'world',
      velocity: [0, 0.6, 0], rotation: [0, 90],
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]], render: sprite('star', 1) }),
    ...arcs,
    // Flash: a small cold six-ray burst in three bands, two frames, over everything.
    em({ id: 'flash_out', phase: 'impact', lifetime: 0.12, size: 1.75, rotation: 12, colorOverLifetime: bandsAt([[0, L[0], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]], render: sprite('flash', 2) }),
    em({ id: 'flash', phase: 'impact', lifetime: 0.11, size: 1.4, rotation: 12, colorOverLifetime: bandsAt([[0, L[2], 1], [0.6, L[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]], render: sprite('flash', 2) }),
    em({ id: 'flash_core', phase: 'impact', lifetime: 0.09, size: 0.88, rotation: 42, colorOverLifetime: bandsAt([[0, L[4], 1], [0.6, L[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]], render: sprite('flash', 2) }),
  ];
}

const emitters = build(ELECTRIC);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/electronics',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.04 },
    { name: 'linger', start: 0.04, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(ELECTRIC) }, lightning: { gradients: grads(LIGHTNING) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 34, seconds: 0.06 }] },
  rigView: 'elevated',
});
