// status/haste, toon, wind: a speed buff on a unit. Loop: tapered speed lines shoot up past the body (light teal on a
// darker teal backing line, so they read on light ground), flat crescent arcs of wind spiral up around the body, and
// at the feet flat crescent arcs swirl on the ground. Elevated rig view, so the flat arcs read as wrapping the body. Proc (the buff starts or is re-applied): a gust bursts out at the
// feet: a hard ground ring snaps out, gust streaks fly outward and a few lobed dust puffs kick up. Outro: the lines
// thin out and a last ring of wind fades. Basic tier: small, low saturation. Numbers are art, tuned by eye on the
// factory renders; none is a target.
//
// Feet layers are spawned at the body centre and drop to the ground in the first frames of life (fast downward drift,
// ground collision without bounce), hidden (size 0) until they land: the rig plays a status at the body centre.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of wind, dark to light. */
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];
const DUST = ['#8a9c96', '#66787a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;

/** Drop to the ground: ~1 m in the first ~0.07 s, then stop flat on it. */
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

const build = (p: Palette): Emitter[] => [
  // Feet: flat crescent arcs swirl on the ground (random turn each, pop in, sweep wider, gone).
  em({
    id: 'swirl', phase: 'loop', loop: true, lifetime: [0.4, 0.5], size: [1.1, 1.3], rate: 6, maxParticles: 6, rotation: [0, 360],
    bursts: [{ time: 0, count: 2 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[2], 0.7], [0.55, p[1], 0.5], [0.85, p[1], 0.25]]),
    sizeOverLifetime: [[0, 0], [0.18, 0], [0.24, 0.8], [1, 1.15]],
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Body: flat crescent arcs of wind spiral up around the body (horizontal, so they wrap it), widening as they rise.
  em({
    id: 'whips', phase: 'loop', loop: true, lifetime: [0.4, 0.5], size: [0.85, 1], rate: 9, maxParticles: 8, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.6 }, velocity: [0, 1.4, 0], bursts: [{ time: 0, count: 2 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.22, p[2], 1], [0.55, p[1], 1], [0.85, p[0], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Speed lines: a darker, wider backing streak and a light streak, shooting up past the body.
  em({
    id: 'lines_back', phase: 'loop', loop: true, lifetime: [0.22, 0.28], size: [0.24, 0.28], rate: 10, maxParticles: 8,
    shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 5, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'lines', phase: 'loop', loop: true, lifetime: [0.2, 0.26], size: [0.16, 0.19], rate: 12, maxParticles: 8,
    shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 5.5, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Proc: the gust at the feet. Dust puffs kick up, a hard ring snaps out, crescent gusts fly outward.
  em({
    id: 'dust', phase: 'proc', lifetime: [0.45, 0.55], size: [0.3, 0.38], speed: [1.2, 1.8], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.06, count: 6 }], shape: { type: 'sphere', radius: 0.4 }, gravity: -1,
    colorOverLifetime: bandsAt([[0, DUST[0], 1], [0.5, DUST[1], 0.9], [0.8, DUST[1], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    // Dark backing ring under the gust ring, so it reads on a light background.
    id: 'gust_ring_back', phase: 'proc', lifetime: 0.42, size: 2.6, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.4, p[1], 0.9], [0.65, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'gust_ring', phase: 'proc', lifetime: 0.42, size: 2.4, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.65, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'gusts', phase: 'proc', lifetime: [0.2, 0.26], size: [0.16, 0.2], speed: [4.5, 6], maxParticles: 12,
    bursts: [{ time: 0.04, count: 10 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, -1.5, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Outro: a last swirl ring at the feet and a few thin lines.
  em({
    id: 'outro_ring', phase: 'outro', lifetime: 0.5, size: 1.4, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[2], 0.9], [0.4, p[1], 0.7], [0.75, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0], [0.14, 0], [0.2, 1], [1, 1.25]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'outro_lines', phase: 'outro', lifetime: [0.2, 0.26], size: [0.05, 0.07], rate: 10, maxParticles: 6, loop: false,
    shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 4.5, 0], bursts: [{ time: 0, count: 3 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/haste',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: { wind: { gradients: grads(WIND) } },
  emitters: build(WIND),
  rigView: 'elevated',
});
