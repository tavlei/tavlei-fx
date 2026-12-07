// zone/wall, realistic (fire, ice, nature, poison, water; defensive): a ring-shaped wall of the element standing on the
// ground round an area. The wall is a ring of tall tongues, each a generated flame loop (Kandinsky 6 Lite video, 8x8
// flipbook, textures/flipbooks/k6lite/fire_torch_a_s702.png) played whole (all 64 frames, random start) on its own
// billboard. Two staggered rings of hidden carriers fly from the centre out to the wall line and, on their death,
// stand a tongue there; the tongues fade in, burn for a second and a half and give way to the next, so the wall keeps
// burning with no visible repeat. The clip is kept white and its brightness mapped onto a ramp: fire burns dense on a
// steep blackbody ramp (the clip is brightest at the root, so roots burn yellow-white, the body orange and the thin tips
// dull red going dark), with dark soot plumes (procedural smoke-plume clip) rising off the top of the wall and
// outliving the tongues, and dense embers; the other elements stay thin on the element's ramp, so the wall reads as
// rising cold vapour tongues (frost, spore haze, green gas, spray) in the element's tint.
// Under it a soft decal marks the ground (scorch, frost, moss, stain, wet), and procedural smoke (billowing plume
// clip, textures/procedural/smoke_plume.png, played once per puff, white; one layer per tone group, soot / blue / green, whose
// material scales the group's smoke tone by the puff's brightness) drifts up off the zone for a few seconds. Flavour,
// each shown only for its own elements: embers that rise and cool (fire), ice chips that arc and fall plus frost motes
// (ice), seed flecks tumbling and spores drifting (nature), drips thrown off that fall back and bubbles rising
// (poison, water). Defensive tier: medium size, low saturation, soft silhouette.
// Intro: the first tongues grow out of the ground and fade in; loop: steady carrier and flavour rates, so the loop has
// no seam; outro: the carriers stop, the last tongues burn out and the last particles finish. Elevated rig view.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
/** Ground decal, smoke (light, dark) per element (judgment): desaturated, darker than the wall. */
const GROUND: Record<string, string> = { fire: '#2a1c16', ice: '#6f97b0', nature: '#2f4a26', poison: '#3c4a1c', water: '#1e3a5a' };
/** Smoke tones (light, dark) by group: soot for fire, blue vapour for ice and water, green haze for nature and poison. */
const SMOKE: Record<string, [string, string]> = {
  soot: ['#5e5048', '#2e2826'],
  cold: ['#a3c0d4', '#577892'],
  green: ['#879d5f', '#465a34'],
};
const SMOKE_GROUPS = Object.keys(SMOKE);
const SMOKE_OF: Record<string, string> = { fire: 'soot', ice: 'cold', water: 'cold', nature: 'green', poison: 'green' };

/** The flame and vapour clip: 64 frames at 28.981 fps (its provenance), a seamless loop, played whole. */
const FPS = 28.981;
const CLIP = 64 / FPS;
const INTRO = 0.55;
/** The loop period: two clip lengths (steady rates, so any length loops; two keeps the light flicker unhurried). */
const PERIOD = 2 * CLIP;
const LOOP_END = INTRO + PERIOD;
/** Tongue lifetime (s): the outro is long enough for the last ones to burn out. */
const TONGUE: [number, number] = [1.0, 1.35];
const END = LOOP_END + TONGUE[1] + 0.1;
/** Wall radius (m). */
const R = 1.2;
/** Carriers: hidden, flying from the centre to the wall line in TAU s; N per ring, two rings staggered by half a step.
 * Height of a tongue's centre (m) so its base meets the ground, and the scatter (m/s, over TAU) round each spot. */
const TAU = 0.2;
const N = 10;
const Y = 0.36;
const JITTER = 0.4;
/** Tongues per second per carrier: one or two stand at every spot. */
const RATE = 1.15;
/** Rising layers: share of life spent hidden at birth, while they leave the middle of the zone. */
const HIDE = 0.12;

type G = Record<string, Gradient>;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** White key ramp (the atlas carries the colour): alpha only. */
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** The decal's three copies: fade in over the intro, hold through the loop, fade out over the outro. */
const life = (id: string, color: string, a: number): G => ({
  [`${id}_in`]: g([[0, color, 0], [1, color, a]]),
  [id]: g([[0, color, a], [1, color, a]]),
  [`${id}_out`]: g([[0, color, a], [0.5, color, 0], [1, color, 0]]),
});
const off = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, a: 0 }));
const pick = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : off(gr));
/** A tongue: fades in as it stands up, holds, thins out at the end. */
const tongue = (a: number): Gradient => w([[0, 0], [0.18, a], [0.7, a], [1, 0]]);
const SMOKE_A = (fire: boolean) => w([[0, 0], [HIDE, 0], [0.25, fire ? 0.2 : 0.16], [0.6, fire ? 0.16 : 0.1], [1, 0]]);

const look = (el: string): G => {
  const p = RAMPS[el]!;
  const fire = el === 'fire';
  const hidden = g([[0, '#000000', 0], [1, '#000000', 0]]);
  const out: G = {
    ...life('decal', GROUND[el]!, 0.4),
    // Tongues: white here, the clip's brightness mapped onto the element's ramp (blackbody for fire; thin = dark, dense
    // = light). The cold elements stay thin vapour.
    tongue_a: fire ? off(tongue(0.55)) : tongue(0.55),
    tongue_b: fire ? off(tongue(0.45)) : tongue(0.45),
    // Fire burns dense on its own root-to-tip ramp (see the `flame` material).
    flame_a: fire ? tongue(0.95) : off(tongue(0.95)),
    flame_b: fire ? tongue(0.85) : off(tongue(0.85)),
    // Fire: dark soot rising off the top of the wall, outliving the tongues.
    soot: fire ? w([[0, 0], [0.12, 0.08], [0.35, 0.26], [0.7, 0.18], [1, 0]]) : w([[0, 0], [1, 0]]),
    // Smoke: one layer per tone group, white here; its material picks the group's smoke tones.
    ...Object.fromEntries(SMOKE_GROUPS.map((k) => [`smoke_${k}`, k === SMOKE_OF[el] ? SMOKE_A(fire) : off(SMOKE_A(fire))])),
    haze: pick(el, ['fire'], g([[0, '#ffffff', 0], [0.3, '#ffffff', 0.7], [1, '#ffffff', 0]])),
    embers: pick(el, ['fire'], g([[0, p[4], 0], [HIDE, p[4], 0], [0.2, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 0.8], [1, p[1], 0]])),
    motes: pick(el, ['ice', 'nature'], g([[0, p[4], 0], [HIDE, p[4], 0], [0.25, p[4], 0.85], [0.8, p[3], 0.6], [1, p[3], 0]])),
    bubbles: pick(el, ['poison', 'water'], g([[0, p[3], 0], [HIDE, p[3], 0], [0.22, p[3], 0.8], [0.85, p[2], 0.7], [1, p[3], 0]])),
    flecks: pick(el, ['nature'], g([[0, p[3], 0], [HIDE, p[3], 0], [0.2, p[2], 1], [0.7, p[1], 0.9], [1, p[1], 0]])),
    // Thrown layers: chips (ice) and drips (poison, water) that arc out and fall.
    chips: pick(el, ['ice'], g([[0, p[4], 0], [0.06, p[3], 1], [0.7, p[2], 0.9], [1, p[1], 0]])),
    drips: pick(el, ['poison', 'water'], g([[0, p[3], 0], [0.06, p[2], 1], [0.7, p[1], 0.9], [1, p[1], 0]])),
  };
  for (const k of Object.keys(out)) out[`${k}_in`] ??= out[k]!;
  for (const ring of ['a', 'b']) for (let i = 0; i < N; i++) for (const ph of ['', '_in']) out[`carry_${ring}${i}${ph}`] = hidden;
  return out;
};
const ELEMENTS = Object.fromEntries(Object.keys(RAMPS).map((k) => [k, look(k)]));
const BASE = ELEMENTS.fire!;

/** Procedural volumetric plume (tools/textures/procedural/burst_atlases.py): billowing lobes lit from above, thinning
 * out; one 8 x 8 one-shot clip per particle, white (the material's luma ramp gives the tone). */
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** One-shot clip: the whole atlas once per particle life, from its first frame. */
const ONE_SHOT = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1, startFrame: 0 };
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const decal = {
  anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, rate: 0, bursts: [{ time: 0, count: 1 }],
  maxParticles: 2, speed: 0, size: 2 * R + 0.3,
  render: { mode: 'horizontal' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
};
/** Hidden carriers: one per spot on the wall line, flying out from the centre (a little scatter) and standing the ring's
 * tongues where they die. Ring b sits half a step round and a little inside. Intro copies start with one tongue each. */
const carriers = (ring: 'a' | 'b', r: number, turn: number, subs: (i: number) => string[]): Omit<Emitter, 'colorOverLifetime'>[] =>
  Array.from({ length: N }, (_, i) => {
    const th = ((i + turn) / N) * 2 * Math.PI;
    const base = {
      anchor: 'source' as const, shape: { type: 'point' as const }, space: 'world' as const, loop: true, rate: RATE,
      maxParticles: 4, lifetime: TAU, speed: [0, JITTER] as [number, number], size: 0.01,
      velocity: [(r * Math.cos(th)) / TAU, Y / TAU, (r * Math.sin(th)) / TAU] as [number, number, number],
      subEmitters: subs(i).map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 },
    };
    return [
      { ...base, id: `carry_${ring}${i}_in`, phase: 'intro' as const, bursts: [{ time: (i % 3) * 0.06, count: 1 }] },
      { ...base, id: `carry_${ring}${i}`, phase: 'loop' as const, bursts: [] },
    ];
  }).flat();
/** A tongue: the whole flame clip on a billboard standing where its carrier died, from a random frame, rising a touch. */
const tongueEmitter = (id: string, size: [number, number], material: string, up: number, order: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 40,
  lifetime: TONGUE, speed: 0, size, rotation: [-5, 5], shape: { type: 'point' }, space: 'world', velocity: [0, up, 0],
  sizeOverLifetime: [[0, 0.55], [0.22, 1], [1, 1.06]],
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.35, material, order },
});
const curtains: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Ground decal: the marked ground inside and under the wall.
  { ...decal, id: 'decal_in', phase: 'intro', loop: false, lifetime: INTRO },
  { ...decal, id: 'decal', phase: 'loop', loop: true, lifetime: PERIOD },
  { ...decal, id: 'decal_out', phase: 'outro', loop: false, lifetime: END - LOOP_END },
  ...carriers('a', R, 0, (i) => (i % 2 ? ['tongue_a', 'flame_a', 'soot'] : ['tongue_a', 'flame_a'])),
  ...carriers('b', R - 0.06, 0.5, () => ['tongue_b', 'flame_b']),
  tongueEmitter('tongue_a', [0.8, 0.95], 'tongue', 0.08, 1),
  tongueEmitter('tongue_b', [0.68, 0.82], 'tongue', 0.08, 2),
  tongueEmitter('flame_a', [0.8, 0.95], 'flame', 0.08, 1),
  tongueEmitter('flame_b', [0.68, 0.82], 'flame', 0.08, 2),
  {
    // Soot (fire): a dark smoke column standing up off the top of the wall a moment after a tongue, rising and
    // spreading well above the flames and outliving them (procedural plume clip, white; the material maps it
    // onto soot greys).
    id: 'soot', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 40,
    lifetime: [1.8, 2.2], speed: [0, 0.12], size: [0.7, 0.85], rotation: [-8, 8], shape: { type: 'point' }, space: 'world',
    velocity: [0, 0.5, 0], sizeOverLifetime: [[0, 0.75], [1, 1.35]], noise: { strength: 0.2, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
    textureSheet: ONE_SHOT,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'soot', order: 0 },
  },
];

/** Rising layers: from the middle of the zone, out towards the wall and up (radial speed `out` in any direction, an
 * upward drift `up` larger than it, so nothing goes below the ground), hidden for a blink at birth. */
const rise = (out: number, up: number) => ({
  anchor: 'source' as const, shape: { type: 'point' as const }, space: 'world' as const, loop: true, bursts: [],
  speed: [out * 0.15, out] as [number, number], velocity: [0, up, 0] as [number, number, number],
});
/** Thrown layers: from the middle of the zone out towards the wall in arcs, landing, bouncing once and dying. */
const thrown = {
  anchor: 'source' as const, shape: { type: 'point' as const }, space: 'world' as const, loop: true, bursts: [],
  speed: [0.9, 1.3] as [number, number], velocity: [0, 1.5, 0] as [number, number, number], gravity: 6,
  collision: { plane: 'ground' as const, bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.6 },
};

const loop: Omit<Emitter, 'colorOverLifetime'>[] = [
  ...SMOKE_GROUPS.map((el): Omit<Emitter, 'colorOverLifetime'> => ({
    // Smoke drifting up off the zone, a few seconds long (one layer per tone group, see `smokeTone`).
    id: `smoke_${el}`, ...rise(0.36, 0.38), maxParticles: 16, rate: 3.2, lifetime: [2.2, 2.7], size: [0.65, 0.8], rotation: [-15, 15],
    noise: { strength: 0.25, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [1, 1.4]],
    textureSheet: ONE_SHOT,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: `puff_${el}` },
  })),
  {
    // Heat haze (fire): large soft quads that bend the scene over the wall.
    id: 'haze', anchor: 'source', shape: { type: 'point' }, space: 'world', loop: true, rate: 1.4, bursts: [],
    maxParticles: 3, lifetime: 1.5, speed: 0, size: 2 * R + 0.4, velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze' },
  },
  {
    // Fire: embers lifting off the zone, wandering and cooling.
    id: 'embers', ...rise(1.2, 0.95), gravity: -0.05, maxParticles: 100, rate: 45, lifetime: [0.9, 1.2], size: [0.03, 0.05],
    noise: { strength: 0.8, frequency: 1.4, scrollSpeed: 1, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.8 },
  },
  {
    // Ice / nature: frost motes and spores drifting up, pale and soft.
    id: 'motes', ...rise(0.9, 0.55), maxParticles: 50, rate: 22, lifetime: [1.4, 1.8], size: [0.03, 0.05],
    noise: { strength: 0.4, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2 },
  },
  {
    // Poison / water: bubbles rising slowly, swelling a little.
    id: 'bubbles', ...rise(0.8, 0.82), maxParticles: 30, rate: 10, lifetime: [1.3, 1.7], size: [0.05, 0.08],
    noise: { strength: 0.3, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.8, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Nature: seed flecks tumbling up and drifting.
    id: 'flecks', ...rise(0.7, 0.75), gravity: 0.3, maxParticles: 30, rate: 10, lifetime: [1.6, 2.1], size: [0.07, 0.1], rotation: [0, 360],
    noise: { strength: 0.6, frequency: 1, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'billboard', texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Ice: chips thrown off the frost, arcing down, bouncing once.
    id: 'chips', ...thrown, maxParticles: 30, rate: 10, lifetime: [0.9, 1.1], size: [0.05, 0.08],
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Poison / water: drips and droplets thrown off the wall, falling back, bouncing once.
    id: 'drips', ...thrown, maxParticles: 30, rate: 12, lifetime: [0.9, 1.1], size: [0.05, 0.07],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
];

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  ...curtains,
  ...loop.flatMap((e) => [
    { ...e, id: `${e.id}_in`, phase: 'intro' as const, bursts: [{ time: 0, count: Math.max(1, Math.round(e.rate * 0.5)) }] },
    { ...e, phase: 'loop' as const },
  ]),
];

/** Puff brightness scales the smoke tone (black -> the mid of light and dark), as a tint would; the puff's alpha shapes it. */
const smokeTone = (sm: string, smd: string) => ({
  nodes: [{ node: 'flipbook' as const, blend: true }, { node: 'distortion' as const, strength: 0.04, scale: 3, scroll: [0, -0.3] as [number, number] }, { node: 'ramp' as const, input: 'luma' as const, gradient: g([[0, '#000000', 1], [1, mix(sm, smd, 0.5), 1]]) }, { node: 'soft' as const, distance: 0.3 }],
});

/** Fire tongue ramp by clip brightness: dark red tips, orange body, yellow-white root (blackbody, a little desaturated). */
const BLACKBODY = g([[0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]]);

/** Mix of two hex colours (t = share of b). */
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

export default defineEffect({
  id: 'zone/wall',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [
    k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, gr[e.id]!])) },
  ])),
  materials: {
    // Tongue: the flame clip, warped a little so neighbouring tongues do not line up, its brightness mapped onto the
    // element's ramp (fire: blackbody; cold elements: rising vapour in the element's tint), soft at the ground.
    tongue: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.03, scale: 3.5, scroll: [0, -0.35] }, { node: 'ramp', input: 'luma', gradient: 'element' }, { node: 'soft', distance: 0.18 }] },
    // Fire tongue: the same clip on a steep blackbody ramp; the clip is densest and brightest at the root, so the root
    // burns yellow-white, the body orange and the thin tips dull red going dark.
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.03, scale: 3.5, scroll: [0, -0.35] }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.18 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.04, scale: 3, scroll: [0, -0.3] }, { node: 'ramp', input: 'luma', gradient: g([[0, '#0c0a0a', 1], [0.5, '#2e2826', 1], [1, '#5a5048', 1]]) }, { node: 'soft', distance: 0.3 }] },
    // Smoke per tone group: the white puff's brightness scales the group's smoke tone.
    ...Object.fromEntries(Object.entries(SMOKE).map(([el, [sm, smd]]) => [`puff_${el}`, smokeTone(sm, smd)])),
    haze: { nodes: [{ node: 'refraction', strength: 0.01, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  lights: [
    { id: 'rise', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1.6]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.6], [0.13, 1.9], [0.27, 1.5], [0.4, 1.8], [0.55, 1.55], [0.7, 1.85], [0.85, 1.5], [1, 1.6]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.6], [1, 0]], range: 4 },
  ],
});
