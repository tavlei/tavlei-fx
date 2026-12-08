// impact/bite, realistic (basic; physical, poison): two jagged jaws snap shut on the target. Each jaw is a gum arc (a
// crescent mesh facing the camera, ragged by warped uvs: an arch above, a cup below, unequal and a little tilted) with
// a row of faceted teeth (four-sided cones with a dark rim; the lower row sits between the upper teeth). Unseen
// carriers (spec/src/bands.ts) lift every part from the anchor to the open pose; there the jaws gape a little wider,
// then fall shut under a strong pull with a faint motion blur, and hand over, where they meet, to held jaws that clamp,
// fade and erode. At the clamp a small white-hot core (the brightest value) inside a ragged burst flash, a short spray
// of bits that falls with gravity (physical: hot metal sparks and faceted chips; poison: heavy drips and a few
// bubbles), and a low cloud (physical: dust from a generated smoke puff; poison: muted sickly gas from the procedural
// plume) that rolls out, thins and drifts off for over a second. A subtle heat-haze quad and a short contact light.
// Each element switches on its own flavour layers; the others stay at zero alpha. The bite sits H above the anchor
// so the lower jaw clears the ground. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry, carried, type Vec3 } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Height of the clamp over the anchor, jaw radius, half gap at the jaw tips when open, overlap of the shut tips. */
const H = 0.8;
const R = 0.62;
const GAP = 0.3;
const BITE = 0.06;
/** Carrier life (anchor to open pose), snap life (open to shut), the snap's opening speed (the jaws gape a little
 * wider before they fall shut) and the snap pull, solved so the tips land BITE past the clamp line after the
 * stepped snap. */
const CL = 0.02;
const SNAP = 0.1;
const RISE = 5.2;
const PULL = (() => {
  const free = carried([0, RISE, 0], SNAP, 0)[1];
  const unit = carried([0, 0, 0], SNAP, 1)[1];
  return (-(GAP + BITE) - free) / unit;
})();
const SHUT = CL + SNAP;

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, a: 0 }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

/** Per element gradients by emitter id. */
const look = (el: string): Record<string, Gradient> => {
  const p = RAMPS[el]!;
  const phys = el === 'physical';
  // the jaw edge: pale bone-steel (physical) or a pale sickly green (poison), low saturation
  const edge = phys ? '#d2c6b2' : '#c4d29a';
  const edgeDim = phys ? '#a8967e' : '#8ca062';
  const body = phys ? '#2e2824' : '#1e2a14';
  const gumC = phys ? '#5a5048' : '#3c4630';
  const only = (yes: boolean, gr: Gradient) => (yes ? gr : off(gr));
  return {
    // gums: the two arcs, a mid-dark ragged band (reads on dark and light ground), lighter while they snap
    gum: g([[0, gumC, 0], [0.3, gumC, 0.6], [1, gumC, 0.85]]),
    gum_held: g([[0, gumC, 0.9], [0.5, gumC, 0.7], [1, gumC, 0]]),
    // fangs: pale teeth with a dark rim, solid while they snap and clamp, then eroding
    fang_body: g([[0, body, 0], [0.15, body, 0.95], [1, body, 0.95]]),
    fang: g([[0, edge, 0], [0.15, edge, 1], [1, edge, 1]]),
    fang_held_body: g([[0, body, 0.95], [0.6, body, 0.7], [1, body, 0]]),
    fang_held: g([[0, edge, 1], [0.35, edge, 0.95], [0.7, edgeDim, 0.6], [1, edgeDim, 0]]),
    // motion blur trailing each fang through the snap
    blur: g([[0, edge, 0], [0.5, edge, 0.15], [1, edge, 0.4]]),
    core: g([[0, p[4], 1], [0.5, p[4], 0.85], [1, p[3], 0]]),
    burst: g([[0, p[4], 1], [0.3, p[3], 0.8], [0.7, p[2], 0.35], [1, p[1], 0]]),
    sparks: only(phys, g([[0, '#fff4e0', 1], [0.15, '#f6c27a', 1], [0.55, '#d0702c', 0.9], [1, '#8a3a14', 0]])),
    chips: only(phys, g([[0, '#5a4a3e', 1], [0.85, '#463a30', 1], [1, '#463a30', 0]])),
    drips: only(!phys, g([[0, p[3], 1], [0.2, p[2], 1], [0.8, p[1], 1], [1, p[1], 0]])),
    bubbles: only(!phys, g([[0, p[3], 0], [0.15, p[3], 0.9], [0.8, p[2], 0.8], [1, p[2], 0]])),
    // dust (physical): the clip keeps its own grey-brown; gas (poison): white, the material maps it onto the ramp
    dust: only(phys, g([[0, '#9a8e82', 0], [0.1, '#9a8e82', 0.5], [0.45, '#857a6e', 0.3], [0.8, '#766c64', 0.1], [1, '#766c64', 0]])),
    gas: only(!phys, w([[0, 0], [0.12, 0.5], [0.45, 0.32], [0.8, 0.1], [1, 0]])),
    haze: w([[0, 0], [0.15, 0.8], [0.6, 0.4], [1, 0]]),
    // carriers are never seen
    hidden: w([[0, 0], [1, 0]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.keys(RAMPS).map((k) => [k, look(k)]));
const BASE = ELEMENTS.physical!;
/** Emitter id -> gradient key (the two jaws share one look). */
const gradKey = (id: string): string => (id.startsWith('at_') ? 'hidden' : id.replace(/_(up|lo)/, ''));

const once = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const };
type E = Omit<Emitter, 'colorOverLifetime'>;
const sub = (o: Omit<E, 'sub' | 'anchor' | 'loop' | 'rate' | 'shape' | 'space' | 'speed' | 'bursts'> & Partial<E>): E => ({
  sub: true, anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], ...o,
});
/** An unseen carrier that leaves the anchor at t = 0, reaches `to` after `life` and fires `subs` there. */
const carrier = (id: string, to: Vec3, subs: string[], life: number): E => ({
  id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: life, size: 0.01,
  bursts: [{ time: 0, count: 1 }], velocity: carry(to, life),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

type Side = 'up' | 'lo';
/** Gum arcs: tilt in the picture plane, lean toward the camera, radius (one shared mesh scaled by particle size, so
 * both jaws draw in one batch); unequal so the bite is no mirror.
 * Fangs: x of each tooth along the arc and its length; the lower row sits between the upper teeth. */
const JAW: Record<Side, { s: 1 | -1; tilt: number; lean: number; r: number; teeth: [x: number, len: number][] }> = {
  up: { s: 1, tilt: 4, lean: 80, r: R, teeth: [[-0.36, 0.2], [-0.14, 0.3], [0.1, 0.27], [0.33, 0.19]] },
  lo: { s: -1, tilt: -3, lean: 86, r: R * 0.9, teeth: [[-0.25, 0.2], [-0.02, 0.24], [0.22, 0.18]] },
};
/** Band width of the gum arcs; the teeth root along the middle of the band. */
const GUM_W = [0.2] as const;
const GUM_ARC = 96;
const jawMesh = (width: number) => ({ procedural: 'crescent' as const, radius: R, width, arc: GUM_ARC, segments: 48 });
const jawRot = (side: Side): [number, number, number] => [JAW[side].lean, JAW[side].s * 90, JAW[side].tilt];
/** Tapered band along the crescent's outer edge (tools/textures/procedural/slash_taper.py). */
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
/** A tooth: a four-sided cone (hard facets), root at the particle, point along +y (turned over for the upper row). */
const TOOTH = { procedural: 'cone' as const, radiusBottom: 0.16, radiusTop: 0, height: 1, segments: 4 };
const FANG_LEN = 0.25;

/**
 * One jaw. Shut, its centre tooth's point reaches BITE past the clamp line; the gum circle centre and every tooth root
 * follow from that. Open is the shut pose moved GAP + BITE back out. Carriers reach the open pose and fire the
 * snapping parts (gum, fangs, blur: all share one velocity and pull, so they land on the shut pose together); other
 * carriers reach the shut pose at SHUT and fire the held parts.
 */
const jaws = (side: Side): E[] => {
  const { s, r, teeth } = JAW[side];
  const rootR = r - GUM_W[0] * 0.45 * (r / R);
  // shut: circle centre so that the centre tooth's point is at H - s * BITE
  const cy = H - s * BITE + s * FANG_LEN - s * rootR;
  const root = (x: number): number => cy + s * Math.sqrt(rootR * rootR - x * x);
  const back = s * (GAP + BITE);
  const shutC: Vec3 = [0, cy, 0];
  const openC: Vec3 = [0, cy + back, 0];
  const rot = jawRot(side);
  const fangRot: [[number, number], [number, number], [number, number]] = side === 'up' ? [[172, 188], [0, 90], [-6, 6]] : [[-8, 8], [0, 90], [-6, 6]];
  const n = teeth.length + 1;
  const motion = { velocity: [0, s * RISE, 0] as Vec3, gravity: s * PULL };
  const gum = (id: string, width: number, texture: E['render']['texture'], material: string, held: boolean): E => sub({
    id, lifetime: held ? 0.26 : SNAP, size: r / R, rotation3d: [rot[0], rot[1], rot[2]], maxParticles: 1,
    ...(held ? {} : motion),
    sizeOverLifetime: held ? [[0, 1], [0.1, 1.03], [0.3, 1], [1, 0.98]] : [[0, 0.94], [0.4, 1.02], [1, 1]],
    render: { mode: 'mesh', mesh: jawMesh(width), texture, blend: 'alpha', intensity: 1, material, cull: 'none' },
  });
  const fang = (id: string, k: number, held: boolean): E => sub({
    id, lifetime: held ? [0.2, 0.28] : SNAP, size: [FANG_LEN * k * 0.9, FANG_LEN * k * 1.1], rotation3d: fangRot, maxParticles: n,
    ...(held ? {} : motion),
    sizeOverLifetime: held ? [[0, 1], [0.1, 1.04], [0.3, 1], [1, 0.7]] : [[0, 0.9], [0.4, 1], [1, 1]],
    // held teeth share the snapping teeth's batch: no material, they fade and draw back into the gum instead
    render: { mode: 'mesh', mesh: TOOTH, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  });
  const out: E[] = [
    carrier(`at_${side}`, openC, [`gum_${side}`], CL),
    carrier(`at_${side}_shut`, shutC, [`gum_${side}_held`], SHUT),
    gum(`gum_${side}`, GUM_W[0], BODY, 'jaw_rag', false),
    gum(`gum_${side}_held`, GUM_W[0], BODY, 'jaw_erode', true),
    // the dark rim is the same tooth a little larger, drawn first; the pale tooth draws over it
    fang(`fang_${side}_body`, 1.25, false),
    fang(`fang_${side}`, 1, false),
    fang(`fang_${side}_held_body`, 1.25, true),
    fang(`fang_${side}_held`, 1, true),
    sub({
      id: `blur_${side}`, lifetime: SNAP, size: 0.06, maxParticles: n, ...motion,
      render: { mode: 'stretched', stretch: 0.018, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    }),
  ];
  teeth.forEach(([x, len], i) => {
    const y = root(x);
    // the tooth's size is random; `len` nudges the root so a long tooth reaches further into the bite
    const lift = -s * (len - FANG_LEN) * 0.5;
    out.push(
      carrier(`at_${side}_t${i}`, [x, y + back + lift, 0], [`fang_${side}_body`, `fang_${side}`, `blur_${side}`], CL),
      carrier(`at_${side}_t${i}_shut`, [x, y + lift, 0], [`fang_${side}_held_body`, `fang_${side}_held`], SHUT),
    );
  });
  return out;
};

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BUBBLE = { file: 'textures/procedural/poison_bubble.png' } as const;
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 };

/** Everything that happens at the clamp (fired by the `at_clamp` carrier when the jaws meet). */
const CLAMP = ['haze', 'dust', 'gas', 'chips', 'drips', 'bubbles', 'sparks', 'burst', 'core'];

const emitters: E[] = [
  carrier('at_clamp', [0, H, 0], CLAMP, SHUT),
  // Haze: one large subtle quad of heat/air bent by the bite, rising a little.
  sub({
    id: 'haze', lifetime: 0.5, size: 1.8, maxParticles: 1, velocity: [0, 0.4, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  }),
  // Dust (physical): a few uneven puffs pushed out of the clamp, sinking toward the ground, widening and thinning.
  sub({
    id: 'dust', lifetime: [1.1, 1.8], size: [0.4, 1.0], maxParticles: 6, speed: [0.3, 0.8], rotation: [0, 360],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0.08, -0.05, 0], gravity: 0.2,
    sizeOverLifetime: [[0, 0.45], [0.3, 0.9], [1, 1.35]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip', order: -1 },
  }),
  // Gas (poison): a few sickly puffs that leak out of the bite, hang, roll and thin out.
  sub({
    id: 'gas', lifetime: [1.2, 1.8], size: [0.4, 1.1], maxParticles: 6, speed: [0.25, 0.6], rotation: [-25, 25],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0.05, 0.12, 0],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.4]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1, startFrame: 0 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 0.85, material: 'gas', order: -1 },
  }),
  // Chips (physical): a few faceted bits knocked out, thrown up and out, tumbling down and settling.
  sub({
    id: 'chips', lifetime: [0.75, 1.0], size: [0.06, 0.1], maxParticles: 9, speed: [1.5, 2.8],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0.3, 1.4, 0], gravity: 9.8,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Drips (poison): heavy venom drops squeezed out of the bite, falling, splashing once on the ground.
  sub({
    id: 'drips', lifetime: [0.55, 0.8], size: [0.06, 0.1], maxParticles: 12, speed: [1.0, 2.4],
    bursts: [{ time: 0, count: 11 }], shape: { type: 'sphere', radius: 0.06 }, velocity: [0.2, 0.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.7, lifetimeLoss: 0.6 },
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }),
  // Bubbles (poison): a few small bubbles bead out of the bite and drift up before they pop.
  sub({
    id: 'bubbles', lifetime: [0.4, 0.7], size: [0.07, 0.14], maxParticles: 6, speed: [0.15, 0.4],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.35, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.9, 1.1], [1, 1.25]],
    render: { mode: 'billboard', texture: BUBBLE, blend: 'alpha', intensity: 1 },
  }),
  // Sparks (physical): short hot streaks struck where the jaws meet, two uneven jets, falling and skipping.
  sub({
    id: 'sparks', lifetime: [0.25, 0.5], size: [0.022, 0.035], maxParticles: 22, speed: [2.5, 5.5],
    bursts: [{ time: 0, count: 20 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0.8, 0.6, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.0 },
  }),
  // Burst: a ragged hot flash over the clamp line (irregular tongues, never a disc), two or three frames.
  sub({
    id: 'burst', lifetime: 0.16, size: 1.05, maxParticles: 1, rotation: [-30, 30],
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: { file: 'textures/procedural/contact_burst.png' }, blend: 'alpha', intensity: 1.2, order: 1 },
  }),
  // Core: the white-hot bite point, the brightest thing, one to two frames.
  sub({
    id: 'core', lifetime: 0.16, size: 0.38, maxParticles: 1,
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  }),
  ...jaws('lo'),
  ...jaws('up'),
];

export default defineEffect({
  id: 'impact/bite',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.45 },
    { name: 'linger', start: 0.45, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(
    Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, gr[gradKey(e.id)] ?? []])) }]),
  ),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[gradKey(e.id)] ?? [] }) as Emitter),
  materials: {
    // ragged jaw: warped uvs tear the crescent's clean outline into a jagged, toothed edge; soft on contact
    jaw_rag: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 6, scroll: [0, 0] },
        { node: 'soft', distance: 0.15 },
      ],
    },
    // held jaw: the same tear, eroded away by noise over its life
    jaw_erode: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 6, scroll: [0, 0] },
        { node: 'noise', scale: 5, scroll: [0, 0], octaves: 2, seed: 9 },
        { node: 'dissolve', from: 0.05, to: 0.95, edge: 0.05, edgeColor: '#8a7e6c' },
        { node: 'soft', distance: 0.15 },
      ],
    },
    // dust clip: keeps its own colour for physical; any element the effect does not define gets its ramp
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // gas: the plume's brightness picks the element ramp (shadowed side dark, lit side light)
    gas: {
      nodes: [
        { node: 'flipbook', blend: true },
        // a muted, sickly green (the poison ramp greyed down: basic intensity keeps saturation low)
        { node: 'ramp', input: 'luma', gradient: [
          { t: 0, color: '#141c0e', a: 1 }, { t: 0.45, color: '#3c4a26', a: 1 }, { t: 0.8, color: '#76885a', a: 1 }, { t: 1, color: '#b4c09a', a: 1 },
        ] },
        { node: 'soft', distance: 0.3 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  // a short, desaturated contact light when the jaws meet (impact phase time 0.17 to 0.3)
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#ece4d6', intensity: [[0, 0], [0.5, 0], [0.6, 1.0], [0.8, 0.4], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 30, seconds: 0.08 }], hitstop: { seconds: 0.04 } },
});
