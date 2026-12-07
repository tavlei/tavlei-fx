// aoe/cage, toon (fire, lightning, ice; damage): a ring of bars shoots up round an area and traps whoever is inside,
// seen from above (rigView elevated). Anticipation: a dim fill and a thin ring snap in at the true radius. Impact: the
// bars burst out of the ground one after another round the ring (a fast sweep) with a scale pop, each a flat-shaded
// tube in three bands (a dark shell, the element's mid band, a near-white core, the brightest value); a lid ring with a
// dark shell pops on over their tops, a translucent wall rises between them, and outlined puffs kick up at their feet.
// Hold: the cage stands; sparks of the element rise inside it and the edge ring stays at the radius. Linger and
// dissipation: the lid and wall step out, the bars shrink back into the ground and the edge ring steps out last.
// Alpha-blended flat bands with dark outer bands, so it reads on a light background; the halo light is the only glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Placement: bars and the lid are reached by unseen carriers (spec/src/bands.ts `carry`) that fire shared sub emitters
// on their death.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const R = 1.25; // area radius (m): the edge ring and the bars sit on it
const N = 12; // bars
const BAR_H = 1.25; // bar height (m)
const CL = 0.05; // carrier life
const SWEEP = 0.012; // delay between bars round the ring (s)
const T_END = 2.1;
const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.3 },
  { name: 'impact' as const, start: 0.3, end: 0.5 },
  { name: 'hold' as const, start: 0.5, end: 1.4 },
  { name: 'linger' as const, start: 1.4, end: 1.7 },
  { name: 'dissipation' as const, start: 1.7, end: T_END },
];
/** Bars, lid and wall live from their birth (impact start + ~0.05 s) to the end: pop up, stand, shrink back down. */
const STAND = 1.72;
/** Lid and wall: scaling them would pull them to the centre, so they keep their size after a small pop and step out in
 * alpha just before the bars sink (the only alpha exits in the effect). */
const LID_POP: Curve = [[0, 1.16], [0.03, 0.96], [0.06, 1.02], [0.09, 1], [1, 1]];
const out = (color: string, a: number, late = color): Gradient => bandsAt([[0, color, a], [0.07, late, a], [0.68, late, a * 0.4], [0.73, late, 0]]);
const standSize = (peak = 1.22): Curve => [[0, 0], [0.035, peak], [0.07, 0.94], [0.1, 1], [0.74, 1], [0.86, 0.7], [0.95, 0.25], [1, 0]];

/** ring_hard's outer edge sits at 0.9 of the half size. */
const ringSize = (r: number) => (2 * r) / 0.9;
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const tube = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: r * 0.8, height: h, segments: 12 });

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => em({ sub: true, maxParticles: N + 2, ...o });

/** Bar feet round the ring, starting at the back left so the sweep runs toward the viewer. */
const FEET: Vec3[] = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2 + 2.2;
  return [Math.cos(a) * R, 0, Math.sin(a) * R];
});

const build = (p: Palette): Emitter[] => [
  // Ground fill inside the ring: a dim mid band that steps down in alpha as the cage goes.
  em({
    id: 'fill', phase: 'anticipation', lifetime: 1.95, size: ringSize(R) * 1.02,
    colorOverLifetime: bandsAt([[0, p[1], 0.32], [0.78, p[1], 0.18], [0.9, p[1], 0.07]]),
    sizeOverLifetime: [[0, 1.12], [0.05, 0.98], [0.09, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
  }),
  // Telegraph: a thin mid-dark ring snaps in at the radius.
  em({
    id: 'tele', phase: 'anticipation', lifetime: 0.32, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[1], 0.9]]), sizeOverLifetime: [[0, 1.25], [0.25, 0.97], [0.4, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -2 },
  }),
  // Edge: a dark back ring and the element band on top; pop on impact, hold, step out in alpha at the end.
  em({
    id: 'edge_back', phase: 'impact', lifetime: 1.78, size: ringSize(R) * 1.05,
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.8, p[0], 0.55], [0.9, p[0], 0.2]]),
    sizeOverLifetime: [[0, 1.15], [0.04, 0.97], [0.08, 1.02], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -2 },
  }),
  em({
    id: 'edge', phase: 'impact', lifetime: 1.78, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.08, p[2], 1], [0.8, p[1], 0.6], [0.9, p[1], 0.2]]),
    sizeOverLifetime: [[0, 1.15], [0.04, 0.97], [0.08, 1.02], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Carriers: one per bar (a fast sweep round the ring) and one for the lid over the bar tops.
  ...FEET.map((f, i) => em({
    id: `at_bar${i}`, phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: +(i * SWEEP).toFixed(3), count: 1 }],
    velocity: carry(f, CL), colorOverLifetime: HIDDEN,
    subEmitters: ['bar_shell', 'bar', 'bar_core', 'puff_shell', 'puff'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  em({
    id: 'at_lid', phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: +(N * SWEEP * 0.6).toFixed(3), count: 1 }],
    velocity: carry([0, BAR_H, 0], CL), colorOverLifetime: HIDDEN,
    subEmitters: ['lid_shell', 'lid'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // The wall between the bars: a low translucent band of the element's mid colour, rising with them.
  em({
    id: 'wall', phase: 'impact', lifetime: STAND - 0.16, size: 1, bursts: [{ time: 0.16, count: 1 }], textureSheet: FLAT,
    colorOverLifetime: out(p[2], 0.2),
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: R, radiusTop: R, height: BAR_H * 0.55, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: -1 },
  }),
  // Bars: a dark shell (back faces only, so it frames the bar as an outline), the mid band, a near-white core.
  sub({
    id: 'bar_shell', lifetime: STAND, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: standSize(),
    render: { mode: 'mesh', mesh: tube(0.115, BAR_H + 0.05), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'front', order: 0 },
  }),
  sub({
    id: 'bar', lifetime: STAND, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, p[3], 1], [0.06, p[2], 1]]),
    sizeOverLifetime: standSize(),
    render: { mode: 'mesh', mesh: tube(0.08, BAR_H), texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({
    id: 'bar_core', lifetime: STAND - 0.06, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: standSize(),
    render: { mode: 'mesh', mesh: tube(0.035, BAR_H - 0.08), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Lid: a flat ring over the bar tops (dark shell under the light band).
  sub({
    id: 'lid_shell', lifetime: STAND - 0.06, size: 1, maxParticles: 2, textureSheet: FLAT, colorOverLifetime: out(p[0], 1),
    sizeOverLifetime: LID_POP,
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.13, outer: R + 0.13, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 0 },
  }),
  sub({
    id: 'lid', lifetime: STAND - 0.06, size: 1, maxParticles: 2, textureSheet: FLAT, colorOverLifetime: out(p[4], 1, p[3]),
    sizeOverLifetime: LID_POP,
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.07, outer: R + 0.07, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  }),
  // Puffs kicked up at each bar's foot: a dark shell and a mid puff, rising a little and shrinking to nothing.
  ...([['puff_shell', p[0], 0.5, 0.9], ['puff', p[1], 0.4, 1]] as const).map(([id, color, size, a]) => sub({
    id, lifetime: 0.42, size, rotation: 25, velocity: [0, 0.7, 0], colorOverLifetime: bandsAt([[0, color, a]]),
    sizeOverLifetime: [[0, 0.3], [0.18, 1.1], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // Hold: sparks of the element rise inside the cage (a near-white head, then the mid band), shrinking away.
  em({
    id: 'sparks', phase: 'hold', lifetime: [0.45, 0.6], size: [0.09, 0.13], maxParticles: 30, rate: 26, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: R * 0.92 }, velocity: [0, 1.4, 0], speed: [0.1, 0.3], rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'aoe/cage',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_END,
  seed: 4,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  lights: [
    { id: 'snap', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0.5], [0.3, 2.2], [1, 1.2]], range: 3.5 },
    { id: 'hold', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 1.2], [1, 0.9]], range: 3.5 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 20, seconds: 0.25 }] },
});
