import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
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
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Low-saturation tiers: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

/** Bubble radius (m) around the shielded unit (the effect's target, at chest height); ring_hard's outer edge sits at
 * 0.9 of the half size. */
const R = 0.85;
const ringSize = (r: number) => (2 * r) / 0.9;

// shield/hit_ripple, toon: a hit lands on a unit's bubble shield. It plays from the attacker (source) to the shielded
// unit (target); the deflect layers are aimed back toward the attacker. Impact: the bubble shows itself for a moment (a
// faint fill, a dark outline ring and a light rim) and flinches; the attacker-facing limb flashes and a two-frame star
// marks the hit there; one fat ripple ring crosses the shell to the far limb. Deflected sparks fly back toward the
// attacker. The bubble steps out in alpha bands. No light (it smudged the ground). Defensive tier: low saturation (muted ramp), medium size. Side rig view.
const build = (p: Palette): Emitter[] => [
  // The bubble: flat two-band shell (dark outline ring + one rim band, a faint flat fill). It flinches on the hit and
  // steps out over the last frames (alpha bands), never a cut.
  em({
    id: 'fill', phase: 'impact', lifetime: 0.6, size: ringSize(R) * 0.95,
    colorOverLifetime: bandsAt([[0, p[2], 0.4], [0.3, p[2], 0.26], [0.65, p[2], 0.16], [0.85, p[2], 0.07]]),
    sizeOverLifetime: [[0, 1.06], [0.08, 0.97], [0.18, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim_back', phase: 'impact', lifetime: 0.6, size: ringSize(R) * 1.08,
    colorOverLifetime: bandsAt([[0, p[0], 0.85], [0.3, p[0], 0.7], [0.65, p[0], 0.45], [0.85, p[0], 0.2]]),
    sizeOverLifetime: [[0, 1.06], [0.08, 0.97], [0.18, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim', phase: 'impact', lifetime: 0.6, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.65, p[2], 0.6], [0.85, p[2], 0.25]]),
    sizeOverLifetime: [[0, 1.06], [0.08, 0.97], [0.18, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // The hit lands on the attacker-facing side: a bright arc lights the near limb of the shell (crescent mesh centred
  // on local -X, aimed), and the impact star sits on that limb (a stretched sprite: head at the bubble's centre, the
  // quad trails toward the attacker, so the star is drawn over the near surface).
  em({
    id: 'limb', phase: 'impact', lifetime: 0.2, size: 1, aim: true, rotation3d: [90, 180, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.8]]),
    sizeOverLifetime: [[0, 1.08], [0.15, 1], [1, 1]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: R * 1.02, width: R * 0.3, arc: 120, segments: 32 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2,
    },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 0.85, rotation: [0, 0], aim: true, space: 'local', velocity: [0.45, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.5, 1], [1, 0.9]],
    render: { mode: 'stretched', stretch: 1, texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // The ripple: one fat bright ring on the shell, seen nearly edge-on (a tall ellipse), crossing from the middle of the
  // dome to the far limb and closing as it goes (its height follows the sphere).
  em({
    id: 'ripple', phase: 'impact', lifetime: 0.3, size: 1, aim: true, space: 'local', velocity: [(0.68 * R) / 0.3, 0, 0],
    rotation3d: [0, 18, -90], bursts: [{ time: 0.04, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.4, 0.95], [0.6, 0.88], [0.8, 0.77], [0.81, 0.45], [1, 0.4]],
    render: {
      mode: 'mesh', mesh: { procedural: 'ring', inner: R * 0.8, outer: R, segments: 48 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1,
    },
  }),
  // Deflected sparks: local space, aimed, so the drift sends them back toward the attacker (local -X).
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.2, 0.32], size: [0.09, 0.13], speed: [1.5, 2.5], maxParticles: 24, aim: true,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [-2.6, 0.5, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.5], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
/** Defensive tier: the element ramp muted 35 % toward grey. */
const tier = (p: Palette): Palette => muted(p, 0.35);

export default defineEffect({
  id: 'shield/hit_ripple',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'hold', start: 0.14, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(tier(p)) }])),
  emitters: build(tier(RAMPS.arcane!)),
});
