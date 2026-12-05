import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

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
// telegraph/circle, toon, neutral: a ground warning. A pale disc and a dark-backed ring mark the area, a darker disc fills
// from the centre outwards as time runs out, a thin ring ticks inward, and when the hit resolves a ring snaps out and
// everything fades by alpha. Idle tier: low saturation, plain. Rendered from the elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'area', phase: 'telegraph', lifetime: 1.7, size: 3,
    colorOverLifetime: bandsAt([[0, p[2], 0], [0.08, p[2], 0.22], [0.9, p[2], 0.22], [1, p[2], 0]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fill', phase: 'telegraph', lifetime: 1.7, size: 3,
    colorOverLifetime: bandsAt([[0, p[1], 0.55], [0.5, p[1], 0.62], [0.85, p[0], 0.7], [0.95, p[0], 0.7]]),
    sizeOverLifetime: [[0, 0.04], [0.12, 0.1], [0.94, 1], [1, 1]],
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
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.06, p[3], 1], [0.82, p[4], 1], [0.95, p[4], 0.6]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Inward ticks: a thin ring shrinks to the centre, three times.
  em({
    id: 'tick', phase: 'telegraph', lifetime: 0.45, size: 3, maxParticles: 4,
    bursts: [{ time: 0.2, count: 1 }, { time: 0.65, count: 1 }, { time: 1.1, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.15, p[3], 0.7], [0.7, p[2], 0.45], [0.95, p[2], 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Resolve: a ring snaps out past the edge and a short pale flash fills the disc.
  em({
    id: 'snap', phase: 'dissipation', lifetime: 0.3, size: 3.3,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 0.8], [0.75, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 1.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'resolve', phase: 'dissipation', lifetime: 0.3, size: 3,
    colorOverLifetime: bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.55], [0.8, p[2], 0.2]]),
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
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(NEUTRAL),
  rigView: 'elevated',
  lights: [{ id: 'area_light', anchor: 'target', phase: 'telegraph', color: 'element', intensity: [[0, 0.5], [1, 1]], range: 2.5 }],
});
