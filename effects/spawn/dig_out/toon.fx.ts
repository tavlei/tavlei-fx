// spawn/dig_out, toon (earth; basic): a thing digs out of the ground. Anticipation: the ground bulges (a low outlined
// mound swells and trembles in two pulses) while dark cracks split open round it in two steps and grit hops off it.
// Impact: the mound bursts: a lobed dirt fountain (a darker backing cloud under a light pop, the brightest, biggest
// moment) shoots up, rock chunks are thrown out tumbling, fall, bounce and sink away, and a flat ring with a dark edge
// snaps out on the ground. Dissipation: a churned crater rim of dirt clods settles and sinks, dust rolls out low along
// the ground and thins; the crack fades last. Short, so the entrance does not hide the thing for long. Basic tier:
// small, low saturation. Elevated rig view (ground effect). Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml earth ramp, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});

const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const T_BURST = 0.32;
const crackTex = (layer: 'lip' | 'rim' | 'core') => ({ file: `textures/toon/crack_${layer}.png` });

/** Mound: swells in two trembling pulses, then is torn open by the burst (shrinks into it in three steps). */
const MOUND_SIZE: [number, number][] = [[0, 0.25], [0.25, 0.7], [0.4, 0.62], [0.65, 0.95], [0.78, 0.88], [0.9, 1.08], [1, 0.3]];
/** A low eight-sided cone of dirt: the bulge (its shell `OUT` wider and taller). */
const mound = (id: string, r: number, h: number, colors: Gradient, outline: boolean): Emitter => em({
  id, phase: 'anticipation', lifetime: T_BURST + 0.03, size: 1, textureSheet: FLAT, colorOverLifetime: colors,
  sizeOverLifetime: MOUND_SIZE,
  render: {
    mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: r, radiusTop: 0, height: h, segments: 8 }, texture: 'disc', blend: 'alpha',
    intensity: 1, cull: outline ? 'front' : 'none', ...(outline ? { order: -1 } : {}),
  },
});

/** A flat ring lying on the ground (mesh ring tipped flat). */
const flatRing = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, rotation3d: [0, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});

const build = (p: Palette): Emitter[] => [
  // Cracks round the mound: a dark lip, a mid rim, a light seam, opening in two steps and fading last.
  ...([['crack_lip', 'lip', p[0], p[0], 0.8], ['crack_rim', 'rim', p[1], p[1], 0.5], ['crack_core', 'core', p[3], p[2], 0.25]] as const).map(
    ([id, layer, c0, c1, a]) => em({
      id, phase: 'anticipation', lifetime: 1.15, size: 2.2, rotation: 25, bursts: [{ time: 0.08, count: 1 }],
      colorOverLifetime: bandsAt([[0, c0, 1], [0.3, c1, 1], [0.6, c1, 0.5 + a / 2]]),
      // The crack seals over the last part of its life (it shrinks back to its centre instead of greying out).
      sizeOverLifetime: [[0, 0.45], [0.09, 0.45], [0.1, 0.75], [0.19, 0.75], [0.2, 1.05], [0.26, 1], [0.62, 1], [1, 0]],
      render: { mode: 'horizontal', texture: crackTex(layer), blend: 'alpha', intensity: 1 },
    })),
  // The bulge: an outlined low cone of dirt.
  mound('mound_o', 0.66, 0.4, bandsAt([[0, p[0], 1]]), true),
  mound('mound', 0.6, 0.34, bandsAt([[0, p[1], 1], [0.3, p[2], 1]]), false),
  // A steeper, lighter cone on the same apex draws over the bulge: its lit top facet, brightening as it swells.
  { ...mound('mound_top', 0.3, 0.34, bandsAt([[0, p[2], 1], [0.3, p[3], 1], [0.8, p[4], 1]]), false), render: { ...mound('x', 0.3, 0.34, [], false).render, order: 1 } },
  // Grit hops off the trembling mound.
  em({
    id: 'hop_grit', phase: 'anticipation', lifetime: [0.22, 0.3], size: [0.07, 0.1], maxParticles: 12, speed: [0.6, 1.1],
    bursts: [{ time: 0.08, count: 5 }, { time: 0.2, count: 5 }], shape: { type: 'circle', radius: 0.4 }, velocity: [0, 1.8, 0],
    gravity: 12, rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Burst: a darker backing fountain of lobed dirt puffs, then a light pop inside it.
  em({
    id: 'fount_back', phase: 'impact', lifetime: [0.4, 0.5], size: [0.6, 0.8], maxParticles: 12, speed: [0.8, 1.6],
    bursts: [{ time: 0, count: 9 }], shape: { type: 'cone', angle: 22, radius: 0.3 }, velocity: [0, 4.2, 0], gravity: 13,
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 1], [0.7, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fount', phase: 'impact', lifetime: [0.24, 0.32], size: [0.45, 0.6], maxParticles: 8, speed: [0.4, 0.9],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 20, radius: 0.2 }, velocity: [0, 3.8, 0], gravity: 13,
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Chunks: rock pyramids thrown up and out, tumbling; they fall, bounce and sink away.
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.65, 0.85], size: [0.2, 0.32], maxParticles: 12, speed: [1.6, 2.6],
    bursts: [{ time: 0.01, count: 9 }], shape: { type: 'cone', angle: 50, radius: 0.35 }, velocity: [0, 3.2, 0], gravity: 13,
    rotation3d: [[0, 360], [0, 360], [0, 360]], collision: { plane: 'ground', bounce: 0.35, dampen: 0.55, lifetimeLoss: 0 },
    textureSheet: FLAT, colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.6, 1], [0.8, 0.6], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0.08, height: 0.75, segments: 4 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Ground ring: snaps out on the burst, a dark edge under a light band, and shrinks away.
  ...([['ring_o', 0.78, 1, true], ['ring', 0.84, 0.95, false]] as const).map(([id, inner, outer, o], i) => em({
    id, phase: 'impact', lifetime: 0.36, size: 1.5, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: o ? bandsAt([[0, p[0], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [0.75, 1.05], [1, 0.2]], ...flatRing(inner, outer, i - 2),
  })),
  // Crater rim: dirt clods (outlined domes) ring the hole, settle and sink.
  ...([['clods_o', 0.2, true], ['clods', 0.17, false]] as const).map(([id, r, o]) => em({
    id, phase: 'impact', lifetime: 0.75, size: 1, maxParticles: 8, bursts: [{ time: 0.03, count: 7 }],
    shape: { type: 'circle', radius: 0.62 }, textureSheet: FLAT,
    colorOverLifetime: o ? bandsAt([[0, p[0], 1]]) : bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.55, p[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.08, 1.15], [0.18, 1], [0.6, 0.9], [1, 0]],
    render: {
      mode: 'mesh', mesh: { procedural: 'dome', radius: r, segments: 10 }, texture: 'disc', blend: 'alpha', intensity: 1,
      cull: o ? 'front' : 'none', ...(o ? { order: -1 } : {}),
    },
  })),
  // Dust rolls out low along the ground and thins (outro: lower value and alpha).
  em({
    id: 'dust', phase: 'impact', lifetime: [0.6, 0.8], size: [0.42, 0.55], maxParticles: 10, speed: [1.4, 2],
    bursts: [{ time: 0.04, count: 8 }], shape: { type: 'circle', radius: 0.5 }, velocity: [0, 0.3, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.3, p[2], 0.8], [0.6, p[1], 0.55], [0.85, p[1], 0.25]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'spawn/dig_out',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_BURST },
    { name: 'impact', start: T_BURST, end: 0.46 },
    { name: 'dissipation', start: 0.46, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(EARTH) } },
  emitters: build(EARTH),
  rigView: 'elevated',
});
