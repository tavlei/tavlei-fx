// impact_surface/liquid, toon (water): a shot hitting a water surface. A pale splash star pops on the surface for two
// frames, a thin water column shoots up (a deep blue edge band under a mid band and a near-white core), slows, shrinks
// and falls back; a crown of fat droplets rings out and up round it and drops back; ripple rings with a dark edge spread
// out on the surface one after another and step down in value, and a little foam sits at the hole and closes last.
// Basic tier: small, low saturation, quick. Rendered from the elevated rig view so the ripples read. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of water, dark to light, muted a little toward slate for the basic tier. */
const WATER: Palette = ['#0e2846', '#2a5a96', '#4c8fcc', '#9fcfee', '#eef8ff'];
const p = WATER;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const stretched = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

/** Column: shoots up, slows at the top and falls back; it shrinks as it slows, so it never pops. */
const COL_V = 5.6;
const COL_G = 14;
const COL_LIFE = 0.66;
const COL_SIZE: [number, number][] = [[0, 0.4], [0.1, 1.15], [0.2, 1], [0.6, 0.8], [1, 0]];
/** Ripple growth: fast out, slow settle. */
/** Ripple growth: fast out, then it holds still while it steps out (a still ring keeps hard edges). */
const RIPPLE: [number, number][] = [[0, 0.15], [0.2, 0.7], [0.42, 0.95], [0.55, 1], [1, 1]];
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat ring mesh on the surface: hard inner and outer edges (no soft texture falloff). */
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT,
  rotation3d: [0, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});

const emitters: Emitter[] = [
  // Ripples on the surface: three rings one after another, each a dark edge band under a light band, stepping down.
  ...[0, 0.16, 0.34].flatMap((time, i) => {
    const s = 1.85 - i * 0.55;
    const life = 0.75 - i * 0.08;
    return [
      em({
        id: `ripple${i}_o`, phase: 'impact', lifetime: life, size: s / 2, bursts: [{ time, count: 1 }],
        colorOverLifetime: bandsAt([[0, p[1], 1], [0.86, p[1], 0.5]]), sizeOverLifetime: RIPPLE,
        ...ringMesh(0.8, 1, -2),
      }),
      em({
        id: `ripple${i}`, phase: 'impact', lifetime: life, size: s / 2, bursts: [{ time, count: 1 }],
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.22, p[3], 1], [0.6, p[2], 1], [0.86, p[2], 0.5]]), sizeOverLifetime: RIPPLE,
        ...ringMesh(0.86, 0.95, -1),
      }),
    ];
  }),
  // Foam at the hole: a pale lobed patch on the surface over a darker ring of water; it closes last.
  em({
    id: 'foam_back', phase: 'impact', lifetime: 0.95, size: 0.62, rotation: 20, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.22, 1], [0.7, 0.85], [1, 0]], render: flat('puff', -1),
  }),
  em({
    id: 'foam', phase: 'impact', lifetime: 0.95, size: 0.5, rotation: 20, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.22, 1], [0.7, 0.85], [1, 0]], render: flat('puff', -1),
  }),
  // Column: an edge band, a mid band and a near-white core on one trajectory (the core on top).
  ...([['column_o', 0.36, bandsAt([[0, p[1], 1]]), 1], ['column', 0.27, bandsAt([[0, p[3], 1], [0.55, p[2], 1]]), 2],
    ['column_core', 0.12, bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), 3]] as const).map(([id, size, c, order]) => em({
    id, phase: 'impact', lifetime: COL_LIFE, size, space: 'world', velocity: [0, COL_V, 0], gravity: COL_G,
    bursts: [{ time: 0.01, count: 1 }], colorOverLifetime: c, sizeOverLifetime: COL_SIZE, render: stretched(0.11, order),
  })),
  // Crown: fat droplets ring out and up round the column and fall back, stepping down from pale to mid blue.
  em({
    id: 'crown', phase: 'impact', lifetime: 0.5, size: 0.15, speed: 1.5, maxParticles: 12, space: 'world',
    bursts: [{ time: 0, count: 10 }], shape: { type: 'circle', radius: 0.12 }, velocity: [0, 2.6, 0], gravity: 10,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.25, 1], [0.8, 0.85], [1, 0]], render: stretched(0.03, 2),
  }),
  // Splash flash: a pale star on the surface at the hit, two frames, over a darker backing star.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.1, size: 1.0, rotation: 10, colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], render: sprite('star', 4),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.09, size: 0.8, rotation: 10, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], render: sprite('star', 4),
  }),
];

export default defineEffect({
  id: 'impact_surface/liquid',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: 1.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 30, seconds: 0.06 }] },
  rigView: 'elevated',
});
