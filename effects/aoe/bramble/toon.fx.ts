// aoe/bramble, toon (nature, poison; damage): thorny vines burst up over a round area and stay a moment, seen from
// above (rigView elevated). Anticipation: a dim fill and a thin ring snap in at the true radius and a dark tangle of
// crescent roots cracks open on the ground. Impact: a short flash, the edge ring pops, and the bramble bursts out with a
// scale pop: arching canes (standing crescent meshes that leave and re-enter the ground), a crown of hooked thorns over
// the area and a tall thorn cluster at the centre, each in hard value bands of the element ramp (near white tip, the
// brightest value; dark base, so it reads on the light background). Spore or gas puffs kick up at their feet, and the
// element's own debris flies: nature sheds leaves, poison throws bubbles that pop. Hold: the bramble stands. Dissipation:
// the canes and thorns sink back into the ground in turn, the edge ring and tangle step out last.
// One look, recoloured per element (taxonomy/element.yaml ramps); the debris layers show only for their own element.
// Alpha-blended flat bands, no additive layers. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
} as const satisfies Record<string, Palette>;
type El = keyof typeof RAMPS;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer that only one element shows: its own bands there, fully transparent elsewhere. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Area radius (m): the edge ring shows it. */
const R = 1.4;
/** ring_hard's outer edge sits at 0.9 of the half size. */
const ringSize = (r: number) => (2 * r) / 0.9;
/** Two-band value strip (v): white over a grey band (linear luma 0.5) ~2 ramp stops darker. */
const BAND = { file: 'textures/toon/spike_band.png' };
/** textures/toon/leaf.png: a pointed leaf, lit above the midrib and shaded below. */
const LEAF = { file: 'textures/toon/leaf.png' };
/** Greys of linear luma k/4: with the `bramble` material (ramp on luma, element gradient) grey k picks ramp stop k. */
const G = ['#000000', '#898989', '#bcbcbc', '#e1e1e1', '#ffffff'] as const;
/** A cane: a crescent mesh (arc around +X in XZ, tapering to 0 at both tips); rotation3d Z 90 stands it up as an arch
 * over its origin whose tips touch the ground, Y turns it towards the camera. v runs across: the outer rim is the white
 * band, the inner side the darker one. */
const CANE = { procedural: 'crescent' as const, radius: 1, width: 0.3, arc: 180, segments: 24 };
/** A thorn: a five-sided cone along +Y from the ground, 1 m tall at size 1. */
const THORN = { procedural: 'cone' as const, radiusBottom: 0.13, radiusTop: 0, height: 1, segments: 5 };
const THORN_FAT = { procedural: 'cone' as const, radiusBottom: 0.14, radiusTop: 0, height: 1, segments: 5 };
/** Mesh parts spawn in a ball over the area and drop to the ground at once (strong gravity, ground collision that stops
 * them), hidden (size 0) until they stand there. */
const DROP = { space: 'world' as const, gravity: 200, collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };
/** Grow out of the ground with an overshoot, hold, sink back. `h` = share of life hidden while it drops. */
const grow = (h: number): Curve => [[0, 0], [h, 0], [h + 0.05, 1.3], [h + 0.1, 0.92], [h + 0.15, 1.04], [h + 0.2, 1], [0.7, 1], [0.76, 1.06], [1, 0]];
const GREY_BANDS = bandsAt([[0, G[4], 1], [0.4, G[3], 1], [0.72, G[2], 1], [0.86, G[1], 1]]);
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1 },
});
/** Pops in, settles, holds; at the end it snaps in a little and is cut. */
const EDGE_POP: Curve = [[0, 1.12], [0.05, 0.97], [0.09, 1.02], [0.13, 1], [0.9, 1], [0.93, 1.03], [1, 0.94]];
const meshRender = (mesh: Emitter['render']['mesh']): Emitter['render'] => ({
  mode: 'mesh', mesh, texture: BAND, blend: 'alpha', intensity: 1, material: 'bramble', cull: 'none',
});

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  return [
    // ---- Ground (order -1): a dim fill, a tangle of crescent roots, the edge ring at the true radius.
    em({
      id: 'fill', phase: 'anticipation', lifetime: 1.5, size: ringSize(R) * 0.98,
      colorOverLifetime: bandsAt([[0, p[1], 0.24], [0.2, p[1], 0.16], [0.86, p[1], 0.08]]),
      sizeOverLifetime: [[0, 1.12], [0.06, 0.97], [0.1, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'tangle', phase: 'anticipation', lifetime: [1.35, 1.45], size: [0.62, 0.9], maxParticles: 14, rotation: [0, 360],
      bursts: [{ time: 0.02, count: 6 }, { time: 0.08, count: 6 }], shape: { type: 'circle', radius: R * 0.75 },
      colorOverLifetime: bandsAt([[0, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.2], [0.06, 1.15], [0.1, 1], [0.8, 1], [0.86, 0.6], [0.93, 0.3], [1, 0]],
      render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'tele', phase: 'anticipation', lifetime: 0.2, ...flatRing(R - 0.07, R),
      colorOverLifetime: bandsAt([[0, p[2], 1]]),
      sizeOverLifetime: [[0, 1.2], [0.35, 0.97], [0.55, 1], [1, 1]],
    }),
    em({
      id: 'edge_back', phase: 'impact', lifetime: 1.18, ...flatRing(R - 0.16, R + 0.05),
      colorOverLifetime: bandsAt([[0, p[0], 1]]),
      sizeOverLifetime: EDGE_POP,
    }),
    em({
      id: 'edge', phase: 'impact', lifetime: 1.18, ...flatRing(R - 0.11, R),
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.82, p[1], 1]]),
      sizeOverLifetime: EDGE_POP,
    }),
    // ---- The bramble. Arching canes: thick at the crown, their tips in the ground.
    em({
      id: 'canes', phase: 'impact', lifetime: [1.2, 1.3], size: [0.45, 0.65], maxParticles: 12,
      rotation3d: [[-12, 12], [55, 125], [90, 90]], bursts: [{ time: 0, count: 5 }, { time: 0.05, count: 5 }],
      shape: { type: 'sphere', radius: R * 0.85 }, ...DROP,
      colorOverLifetime: GREY_BANDS, sizeOverLifetime: grow(0.1), render: meshRender(CANE),
    }),
    // A crown of thorns all over the area, splayed outward a little.
    em({
      id: 'thorns', phase: 'impact', lifetime: [1.1, 1.2], size: [0.55, 0.9], maxParticles: 24,
      rotation3d: [[-25, 25], [0, 360], [-25, 25]], bursts: [{ time: 0.02, count: 10 }, { time: 0.07, count: 8 }],
      shape: { type: 'sphere', radius: R * 0.95 }, ...DROP,
      colorOverLifetime: GREY_BANDS, sizeOverLifetime: grow(0.11), render: meshRender(THORN),
    }),
    // Hold: late thorns keep popping up between the others, so the bramble keeps growing while it stands.
    em({
      id: 'thorns_late', phase: 'hold', lifetime: [0.72, 0.8], size: [0.45, 0.7], maxParticles: 12,
      rotation3d: [[-25, 25], [0, 360], [-25, 25]], bursts: [{ time: 0.02, count: 3 }, { time: 0.14, count: 3 }, { time: 0.26, count: 3 }],
      shape: { type: 'sphere', radius: R * 0.9 }, ...DROP,
      colorOverLifetime: GREY_BANDS, sizeOverLifetime: grow(0.15), render: meshRender(THORN),
    }),
    // The tall centre cluster: the hitbox, highest and brightest.
    em({
      id: 'core', phase: 'impact', lifetime: [1.25, 1.3], size: [1.3, 1.7], maxParticles: 6,
      rotation3d: [[-28, 28], [0, 360], [-28, 28]], bursts: [{ time: 0, count: 3 }],
      shape: { type: 'sphere', radius: 0.4 }, ...DROP,
      colorOverLifetime: GREY_BANDS, sizeOverLifetime: grow(0.08), render: meshRender(THORN_FAT),
    }),
    // Impact flash at the centre (two frames) over a dark backing, so it reads on the light background.
    em({
      id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 2.5, rotation: [0, 30],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.0, rotation: [0, 30],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9]]),
      sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    // Spore / gas puffs kicked up at the feet of the bramble: flat lobed bands that pop, drift up and shrink away.
    em({
      id: 'puff', phase: 'impact', lifetime: [0.55, 0.65], size: [0.42, 0.52], speed: [0.5, 0.9], maxParticles: 12, rotation: [0, 360],
      bursts: [{ time: 0.02, count: 8 }], shape: { type: 'circle', radius: R * 0.7 }, velocity: [0, 0.6, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.3, p[2], 0.8], [0.7, p[2], 0.45]]),
      sizeOverLifetime: [[0, 0.25], [0.15, 1.1], [0.3, 1], [0.7, 1.05], [0.85, 0.6], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Element debris: leaves for nature, bubbles (rings that pop) for poison.
    em({
      id: 'leaves', phase: 'impact', lifetime: [0.75, 0.9], size: [0.24, 0.3], speed: [0.9, 1.5], maxParticles: 16, rotation: [0, 360],
      bursts: [{ time: 0.04, count: 12 }], shape: { type: 'cone', angle: 55, radius: R * 0.6 }, velocity: [0, 1.8, 0], gravity: 4,
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.1, 1.2], [0.2, 1], [0.85, 1], [1, 0.2]],
      render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'bubbles', phase: 'impact', lifetime: [0.5, 0.75], size: [0.18, 0.26], speed: [0.4, 0.9], maxParticles: 16,
      bursts: [{ time: 0.04, count: 12 }], shape: { type: 'circle', radius: R * 0.8 }, velocity: [0, 1.5, 0], gravity: 1,
      colorOverLifetime: only(el, 'poison', bandsAt([[0, p[3], 1], [0.82, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.82, 1], [0.83, 1.4], [1, 1.5]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Hold: spores (nature) or bubbles (poison) keep rising out of the bramble.
    em({
      id: 'spores', phase: 'hold', lifetime: [0.5, 0.65], size: [0.13, 0.17], speed: [0.1, 0.3], maxParticles: 24, rotation: [0, 360],
      bursts: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((time) => ({ time, count: 3 })), shape: { type: 'circle', radius: R * 0.75 },
      velocity: [0, 1.3, 0],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.3], [0.25, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'bubbles_hold', phase: 'hold', lifetime: [0.45, 0.6], size: [0.14, 0.22], speed: [0.1, 0.3], maxParticles: 24,
      bursts: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((time) => ({ time, count: 3 })), shape: { type: 'circle', radius: R * 0.75 },
      velocity: [0, 1.1, 0],
      colorOverLifetime: only(el, 'poison', bandsAt([[0, p[3], 1], [0.82, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.82, 1], [0.83, 1.4], [1, 1.5]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'aoe/bramble',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.75,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: 1.75 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: Object.fromEntries((Object.keys(RAMPS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  materials: { bramble: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] } },
  emitters: build('nature'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 22, seconds: 0.25 }], hitstop: { seconds: 0.04 } },
});
