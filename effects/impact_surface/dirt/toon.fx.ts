// impact_surface/dirt, toon (physical, earth): a shot hits soft soil. Impact: a pale clump of loose earth bursts out of the hole, a crown of earth sprays up and out
// from the hole (thick streaks with a sunlit head, the brightest thing in frames 1-2) and an irregular splat of dark
// soil is thrown onto the ground around it. A short column of lumpy clods (outlined, lit top band) rises out of the
// hole. Linger: the clods hang at the top for a beat and fall back with a dull thud (they barely bounce), crumbs patter
// down around the hole, and low outlined dust lumps roll out at the base. Dissipation: the dust lumps shrink away (they
// keep their colour and outline, no grey fade), the crumbs settle, and the splat shrinks back into the hole last.
// Own soil ramp for physical (the physical ramp is grey-brown), the element ramp for earth, a slate ramp for neutral;
// every band has its own luminance. Basic tier, elevated view. Numbers are art, tuned by eye; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Soil, dark to light: wet shadow, loam, dry soil, sunlit crumb, pale dust. */
const SOIL: Palette = ['#241a12', '#5a3f28', '#8f6a44', '#c9a57a', '#f0e2c8'];
/** taxonomy/element.yaml earth ramp. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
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
/** Outlined lobed lump (dark outline, mid band, light body baked in; the gradient tints it). */
const LUMP = { file: 'textures/toon/frost_puff.png' } as const;
const lump = (order?: number) => ({ mode: 'billboard' as const, texture: LUMP, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const sprite = (texture: 'disc', order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (order = -1) => ({ mode: 'horizontal' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** Soil lands dead: almost no bounce. */
const thud = { plane: 'ground' as const, bounce: 0.12, dampen: 0.8, lifetimeLoss: 0.3 };

/** Splat blots: where each lands on the ground around the hole (x, z in m) and when. */
const BLOTS: [x: number, z: number, t: number][] = [[0, 0, 0], [0.55, 0.2, 0.02], [-0.5, 0.35, 0.03], [0.15, -0.55, 0.03], [-0.3, -0.35, 0.04], [0.75, -0.35, 0.05]];
const BLOT_LIFE = 0.05;

function build(p: Palette): Emitter[] {
  return [
    // Splat: unseen carriers drop soil blots on the ground around the hole; they shrink back into it at the end.
    ...BLOTS.map(([x, z, t], i) => em({
      id: `splat_seed_${i}`, phase: 'impact', lifetime: BLOT_LIFE, size: 0.05, bursts: [{ time: t, count: 1 }], space: 'world',
      velocity: carry([x, 0.01, z], BLOT_LIFE), colorOverLifetime: hidden, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'splat' }],
    })),
    em({ id: 'splat', sub: true, space: 'world', maxParticles: 8, lifetime: [1.15, 1.25], size: [0.55, 0.85], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.1, p[1], 1]]), sizeOverLifetime: [[0, 0.3], [0.06, 1.1], [0.12, 1], [0.7, 1], [1, 0]], render: flat(-1) }),
    // Dust lumps: low outlined lumps rolling out at the base; they shrink away and keep their colour.
    em({ id: 'dust', phase: 'impact', lifetime: [0.6, 0.8], size: [0.7, 0.9], speed: [0.9, 1.4], maxParticles: 6,
      bursts: [{ time: 0.05, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1], [1, 0]], render: lump() }),
    // Crown: thick streaks of earth spray up and out; sunlit heads first, then soil.
    em({ id: 'crown', phase: 'impact', lifetime: [0.35, 0.45], size: [0.36, 0.46], speed: [2.6, 3.6], maxParticles: 16,
      bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 4.6, 0], gravity: 14,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]], render: streak(0.13) }),
    // Clods: outlined lumps tumbling up the column; lit as they leave, loam as they fall; dead thud.
    em({ id: 'clods', phase: 'impact', lifetime: [0.95, 1.1], size: [0.36, 0.5], speed: [0.6, 1.5], maxParticles: 9,
      bursts: [{ time: 0.01, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 6.4, 0], gravity: 13, rotation: [0, 360],
      collision: thud, colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.55, p[2], 1]]), sizeOverLifetime: [[0, 0.6], [0.1, 1], [0.85, 1], [1, 0]], render: lump(1) }),
    // Clump burst: a pale outlined clump of loose earth bursts out of the hole for two frames, squashed wide.
    em({ id: 'burst', phase: 'impact', lifetime: [0.12, 0.14], size: [0.75, 0.9], speed: [0.6, 1.0], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.2, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.5]], render: lump(1) }),
    // Crumbs: small bits thrown wider that patter down around the hole.
    em({ id: 'crumbs', phase: 'impact', lifetime: [0.8, 1.0], size: [0.1, 0.14], speed: [1.4, 2.4], maxParticles: 18,
      bursts: [{ time: 0.02, count: 16 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 5, 0], gravity: 12, rotation: [0, 360],
      collision: thud, colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('disc', 1) }),
  ];
}

const emitters = build(SOIL);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/dirt',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(SOIL) }, earth: { gradients: grads(EARTH) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 25, seconds: 0.08 }] },
  rigView: 'elevated',
});
