// impact_surface/concrete, toon (physical): a shot hits a concrete floor. Impact: a pale ray burst pops for two
// frames (dark-backed) and a cracked crater snaps open under it (dark lip, pale broken rim, dark fissures). A low ring
// of pale powder rolls out wide along the floor as lobed puffs, each with its own dark outline band, and a short
// central plume puffs up; angular grey chunks are thrown out in a flat arc and bounce. Linger: the powder hangs, swells
// and steps down to a dull grey. Dissipation: the powder shrinks away, the crater stays last and steps down in alpha.
// Own pale concrete ramp (the physical ramp is warm brown); every band has its own luminance for the neutral tint.
// Basic tier. Elevated rig view so the crater reads. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Concrete, dark to light: shadow, wet grey, cement, powder, chalk white. */
const CONCRETE: Palette = ['#2b2826', '#6a645c', '#a59d91', '#d8d1c4', '#faf7f0'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'flash';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const ground = { plane: 'ground' as const, bounce: 0.35, dampen: 0.55, lifetimeLoss: 0.2 };
const CRACK = (layer: 'lip' | 'rim' | 'core') => ({ file: `textures/toon/crack_${layer}.png` });

/** Powder puff over its life: pops in, swells while it hangs, shrinks away. */
const puffLife: [number, number][] = [[0, 0.35], [0.12, 1], [0.6, 1.12], [1, 0]];
const crackPop: [number, number][] = [[0, 0.3], [0.05, 1.1], [0.1, 1], [1, 1]];

function build(p: Palette): Emitter[] {
  const powderSub = { sub: true, space: 'world' as const, maxParticles: 14, lifetime: 0.78, velocity: [0, 0.32, 0] as [number, number, number], sizeOverLifetime: puffLife, rotation: 20 };
  const plumeSub = { sub: true, space: 'world' as const, maxParticles: 4, lifetime: 0.7, velocity: [0, 0.7, 0] as [number, number, number], sizeOverLifetime: puffLife, rotation: -15 };
  return [
    // Crater: dark lip, pale broken rim, dark fissures; it outlasts everything and steps down.
    em({ id: 'crater_lip', phase: 'impact', lifetime: 1.2, size: 2.5, rotation: 20, sizeOverLifetime: crackPop,
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[1], 0.6], [0.86, p[1], 0.3]]), render: { mode: 'horizontal', texture: CRACK('lip'), blend: 'alpha', intensity: 1 } }),
    em({ id: 'crater_rim', phase: 'impact', lifetime: 1.2, size: 2.5, rotation: 20, sizeOverLifetime: crackPop,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.55, p[2], 0.75], [0.82, p[2], 0.35]]), render: { mode: 'horizontal', texture: CRACK('rim'), blend: 'alpha', intensity: 1 } }),
    em({ id: 'crater', phase: 'impact', lifetime: 1.2, size: 2.5, rotation: 20, sizeOverLifetime: crackPop,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[0], 0.6], [0.86, p[0], 0.3]]), render: { mode: 'horizontal', texture: CRACK('core'), blend: 'alpha', intensity: 1 } }),
    // Chunks: angular grey pieces thrown out low and wide; dark first, the pale one on top; they bounce.
    em({ id: 'chunks', phase: 'impact', lifetime: [0.55, 0.75], size: [0.24, 0.32], speed: [2.6, 3.6], maxParticles: 12,
      bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9, rotation: [0, 360],
      collision: ground, colorOverLifetime: bandsAt([[0, p[2], 1], [0.25, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('star', 1) }),
    // Powder ring: unseen carriers roll out low along the floor and leave an outlined puff where each stops.
    em({ id: 'powder_seed', phase: 'impact', lifetime: [0.12, 0.26], size: 0.05, speed: [4.2, 5.6], maxParticles: 12,
      bursts: [{ time: 0.02, count: 11 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 3, 0],
      colorOverLifetime: hidden, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'powder_back' }, { trigger: 'death', emitter: 'powder' }] }),
    em({ id: 'powder_back', ...powderSub, size: [0.84, 0.98], colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[1], 0.75], [0.8, p[1], 0.45]]), render: sprite('puff') }),
    em({ id: 'powder', ...powderSub, size: [0.68, 0.8], colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.45, p[2], 0.85], [0.8, p[2], 0.5]]), render: sprite('puff') }),
    // Central plume: a short column of puffs straight up out of the crater.
    em({ id: 'plume_seed', phase: 'impact', lifetime: [0.08, 0.2], size: 0.05, speed: [0.2, 0.5], maxParticles: 4,
      bursts: [{ time: 0.01, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 5.5, 0],
      colorOverLifetime: hidden, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'plume_back' }, { trigger: 'death', emitter: 'plume' }] }),
    em({ id: 'plume_back', ...plumeSub, size: [1.05, 1.2], colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[1], 0.75], [0.8, p[1], 0.45]]), render: sprite('puff') }),
    em({ id: 'plume', ...plumeSub, size: [0.86, 0.98], colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 0.85], [0.8, p[2], 0.5]]), render: sprite('puff') }),
    // Flash: a pale ray burst, two frames, dark-backed, over everything.
    em({ id: 'flash_back', phase: 'impact', lifetime: 0.1, size: 1.9, rotation: 12, colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.5]], render: sprite('flash', 1) }),
    em({ id: 'flash', phase: 'impact', lifetime: 0.09, size: 1.5, rotation: 12, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.5]], render: sprite('flash', 1) }),
  ];
}

const emitters = build(CONCRETE);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/concrete',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(CONCRETE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 30, seconds: 0.08 }] },
  rigView: 'elevated',
});
