// impact_surface/crystal, toon (physical, ice): a shot hits a crystal growth. Impact: a bright four-point glint pops
// over a dark backing for two frames, and a small outlined cluster of crystal spikes juts up out of the hit with a scale
// pop and stays as the mark. Gem chips: faceted chunks are thrown up and tumble, their facets flashing light, mid and
// deep in turn as they turn, and bounce. Slivers: thin bright shards flick out fast and short. Ringing sparkle: unseen
// carriers fly out with the chips and leave outlined glints that twinkle on and off three times. Dissipation: the
// glints ring out, the cluster shrinks away last. Physical: an amethyst ramp (violet, pink-white highlight); ice: the
// element ramp, band for band. Basic tier, elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Amethyst, dark to light: outline plum, deep violet, violet body, lilac facet, pink-white glint. */
const AMETHYST: Palette = ['#221432', '#55307a', '#9460c2', '#d2aaee', '#fbf0ff'];
/** taxonomy/element.yaml ramp of ice, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#b4c4d8', '#eef3f8'];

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
type Tex = 'disc' | 'star' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const file = (name: string, order?: number) => ({ mode: 'billboard' as const, texture: { file: name }, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const ground = { plane: 'ground' as const, bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.15 };

/** Cluster: juts up with overshoot, holds, shrinks away at the end. */
const JUT: [number, number][] = [[0, 0.1], [0.05, 1.18], [0.1, 0.95], [0.14, 1], [0.78, 1], [1, 0]];
/** Ringing twinkle: on, off, on, off, on, off, a last small flash. */
const RING: [number, number][] = [[0, 0.2], [0.06, 1.2], [0.16, 0.8], [0.24, 0], [0.32, 0], [0.4, 1], [0.5, 0.7], [0.58, 0], [0.66, 0], [0.74, 0.75], [0.84, 0.5], [0.92, 0], [1, 0]];
const POP: [number, number][] = [[0, 0.6], [0.3, 1.25], [1, 0.4]];
const LIFT = 0.36;
const CARRIER = 0.05;

function build(p: Palette): Emitter[] {
  const glintSub = { sub: true, space: 'world' as const, maxParticles: 8, lifetime: 0.7, gravity: 0.4 };
  return [
    // Cluster: an outlined clump of crystal spikes jutting out of the hit, lifted by a carrier so it stands on the floor.
    em({ id: 'cluster_seed', phase: 'impact', lifetime: CARRIER, size: 0.05, velocity: carry([0, LIFT, 0], CARRIER), colorOverLifetime: hidden,
      render: sprite('disc'), subEmitters: [{ trigger: 'death', emitter: 'cluster' }] }),
    em({ id: 'cluster', sub: true, space: 'world', lifetime: 1.05, size: 0.95, sizeOverLifetime: JUT,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.5, p[2], 1]]), render: file('textures/toon/frost_shard.png', -1) }),
    // Gem chips: faceted chunks thrown up, tumbling; the facets flash light, mid and deep in turn; they bounce.
    em({ id: 'gems', phase: 'impact', lifetime: [0.6, 0.8], size: [0.26, 0.34], speed: [1.4, 2.2], maxParticles: 10,
      bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.8, 0], gravity: 11,
      rotation: [0, 360], collision: ground,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[2], 1], [0.35, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.08, 1.15], [0.16, 1], [0.82, 1], [1, 0]], render: file('textures/procedural/freeze_chip.png', 1) }),
    // Slivers: thin bright shards flicked out fast and short, dark-backed so they read on a light floor.
    em({ id: 'slivers_back', phase: 'impact', lifetime: [0.22, 0.3], size: [0.15, 0.18], speed: [2.6, 3.6], maxParticles: 8,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: streak(0.06, 1) }),
    em({ id: 'slivers', phase: 'impact', lifetime: [0.22, 0.3], size: [0.09, 0.11], speed: [2.6, 3.6], maxParticles: 8,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: streak(0.06, 1) }),
    // Ringing sparkle: unseen carriers fly out and drop an outlined glint that twinkles three times.
    em({ id: 'glint_seed', phase: 'impact', lifetime: [0.08, 0.3], size: 0.05, speed: [1.2, 2.2], maxParticles: 7,
      bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.8, 0], gravity: 3,
      colorOverLifetime: hidden, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }] }),
    em({ id: 'glint_back', ...glintSub, size: 0.5, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: RING, render: sprite('star', 2) }),
    em({ id: 'glint', ...glintSub, size: 0.36, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: RING, render: sprite('star', 2) }),
    // Flash: a bright four-point glint, two frames, dark-backed, over everything.
    em({ id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 2.1, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: POP, render: sprite('star', 2) }),
    em({ id: 'flash_mid', phase: 'impact', lifetime: 0.11, size: 1.75, colorOverLifetime: bandsAt([[0, p[2], 1]]), sizeOverLifetime: POP, render: sprite('star', 2) }),
    em({ id: 'flash', phase: 'impact', lifetime: 0.1, size: 1.2, colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), sizeOverLifetime: POP, render: sprite('star', 2) }),
  ];
}

const emitters = build(AMETHYST);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/crystal',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(AMETHYST) }, ice: { gradients: grads(ICE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 32, seconds: 0.06 }] },
  rigView: 'elevated',
});
