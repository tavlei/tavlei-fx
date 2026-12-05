import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
/** Neutral ramp, darker in the mid bands than taxonomy/element.yaml so the telegraph keeps its shape on light backgrounds. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];
/** Warning ramp (fire), dark to light: the telegraph reads as a hazard in its element colour. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];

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
// telegraph/circle, toon, fire: a ground warning. A pale disc and a dark-backed ring mark the area, a darker disc fills
// from the centre outwards as time runs out, a thin ring ticks inward, and when the hit resolves a ring snaps out and
// everything fades by alpha. Idle tier: low saturation, plain. Rendered from the elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'area', phase: 'telegraph', lifetime: 1.7, size: 3,
    colorOverLifetime: bandsAt([[0, p[2], 0], [0.08, p[2], 0.14], [0.9, p[2], 0.14], [1, p[2], 0]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fill', phase: 'telegraph', lifetime: 1.7, size: 3,
    colorOverLifetime: bandsAt([[0, p[2], 0.55], [0.5, p[2], 0.65], [0.85, p[1], 0.8], [0.95, p[1], 0.8]]),
    sizeOverLifetime: [[0, 0], [0.12, 0.1], [0.94, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'edge_back', phase: 'telegraph', lifetime: 1.7, size: 3.25,
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.06, p[0], 0.85], [0.92, p[0], 0.85], [1, p[0], 0]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'edge', phase: 'telegraph', lifetime: 1.7, size: 3.1,
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.06, p[3], 1], [0.82, p[3], 1], [0.95, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Inward ticks: a thin ring shrinks to the centre, three times.
  em({
    id: 'tick', phase: 'telegraph', lifetime: 0.45, size: 3, maxParticles: 4,
    bursts: [{ time: 0.0, count: 1 }, { time: 0.2, count: 1 }, { time: 0.65, count: 1 }, { time: 1.1, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.15, p[3], 0.7], [0.7, p[2], 0.45], [0.95, p[2], 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Resolve: a ring snaps out past the edge and a short pale flash fills the disc.
  em({
    id: 'snap_back', phase: 'dissipation', lifetime: 0.3, size: 3.3,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.5, p[1], 0.85], [0.8, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 1.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'snap', phase: 'dissipation', lifetime: 0.3, size: 3.15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 0.8], [0.75, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 1.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'resolve', phase: 'dissipation', lifetime: 0.3, size: 3,
    colorOverLifetime: bandsAt([[0, p[2], 0.7], [0.4, p[2], 0.4], [0.8, p[1], 0.2]]),
    sizeOverLifetime: [[0, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'telegraph/circle',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'mobile' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(FIRE),
  rigView: 'elevated',
});
