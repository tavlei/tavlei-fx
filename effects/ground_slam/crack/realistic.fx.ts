// ground_slam/crack, realistic: a fist or hammer drives into the ground at the caster and the ground splits forward.
// Anticipation: the ground under the blow darkens and a few loose pebbles hop as the weight comes down. Impact: a hot
// flash smeared flat along the ground (never a disc), a dust blast thrown up at about 45 degrees and rock chunks that
// arc, bounce once and settle. Then the fissure rips forward from the crater: a jagged main run with uneven branches
// splitting off it and a short tear behind, every segment opening in turn (the rip runs at about 9 m/s). Each segment
// is a wide torn fissure decal lying flat on the ground (black depth, light broken lip; tools/textures/procedural/
// ground_crack.py) with a glowing seam inside it that cools and breaks into a ragged line, and angular chips torn out of
// its lip arc up, bounce once and settle. Three vents along the crack breathe low wisps (soot, ozone haze, frost vapour
// or dust by element) and spit their element: fire embers, lightning crackle, ice glints and shards, earth grit. One
// continuous dust sheet lies along the whole crack, rolls out with the rip and thins away; the torn mark stays to the end. Positions along the crack come from invisible carriers that fly to a point and spawn the
// segment there on death. Elevated rig view. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'earth' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['earth', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element: seam glow (white-hot, light, mid, low), flash, smoke (light, dark), torn mark, jet (hot, cool). */
interface Pal { seam: [string, string, string, string]; smoke: [string, string]; mark: string; ground: string; jet: [string, string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps; smoke is the desaturated, darker version (style guide: smoke never brighter than the hit)
  earth: { seam: ['#f7ecc8', '#dcc07a', '#b0803c', '#6b4a26'], smoke: ['#7a6a58', '#57493a'], mark: '#1c140c', ground: '#a08c76', jet: ['#5a4632', '#3e3022', '#2a1c10'] },
  fire: { seam: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#5a504a', '#3a322e'], mark: '#1e0e0a', ground: '#8c7a6e', jet: ['#fff2c8', '#ffb23a', '#a3200c'] },
  lightning: { seam: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#727688', '#53566a'], mark: '#14122a', ground: '#8a8c9a', jet: ['#fbfcff', '#cfe0ff', '#5148c8'] },
  ice: { seam: ['#f2fcff', '#b5ebf7', '#5ec4e6', '#2a6f9c'], smoke: ['#6a8496', '#4a6476'], mark: '#0c1e2e', ground: '#8ca2b0', jet: ['#f2fcff', '#b5ebf7', '#2a6f9c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal, el: El) => Gradient> = {
  carrier: () => HIDDEN,
  press: (p) => g([0, p.mark, 0], [0.5, p.mark, 0.35], [1, p.mark, 0.6]),
  pebbles: () => g([0, '#6e5e50', 1], [0.85, '#5a4c40', 1], [1, '#5a4c40', 0]),
  // the flash smeared flat along the ground: white-hot for a frame, then the element's light
  smear: (p) => g([0, p.seam[0], 0.95], [0.5, p.seam[0], 0.75], [0.8, p.seam[1], 0.3], [1, p.seam[2], 0]),
  core: (p) => g([0, p.seam[0], 1], [0.25, p.seam[0], 0.9], [0.6, p.seam[1], 0.4], [1, p.seam[2], 0]),
  // the crater and the torn fissure carry their own value (black depth, light broken lip): tinted with the ground colour
  crater: (p) => g([0, p.ground, 0.7], [0.02, p.ground, 1], [0.8, p.ground, 0.92], [1, p.ground, 0]),
  lip: (p) => g([0, p.ground, 0], [0.04, p.ground, 1], [0.8, p.ground, 0.9], [1, p.ground, 0]),
  // the glowing seam: opens white-hot, cools down the element ramp and breaks up
  seam: (p) => g([0, p.seam[0], 1], [0.15, p.seam[1], 0.95], [0.45, p.seam[2], 0.7], [0.8, p.seam[3], 0.35], [1, p.seam[3], 0]),
  // dust blast and rolling dust: darker than the flash, smooth fade
  blast: (p) => g([0, p.smoke[1], 0.55], [0.06, p.smoke[0], 0.6], [0.4, p.smoke[1], 0.4], [1, p.smoke[1], 0]),
  // one dust sheet rolling low along the whole crack: thickens as it rolls out, then thins away smoothly
  sheet: (p) => g([0, p.smoke[1], 0], [0.12, p.smoke[1], 0.62], [0.45, p.smoke[0], 0.44], [0.75, p.smoke[0], 0.2], [1, p.smoke[0], 0]),
  // vent puffs: start thin, thicken, climb and thin out
  vent: (p) => g([0, p.smoke[1], 0], [0.15, p.smoke[1], 0.24], [0.5, p.smoke[0], 0.15], [1, p.smoke[0], 0]),
  pool: (p) => g([0, p.seam[0], 0.9], [0.3, p.seam[1], 0.6], [1, p.seam[2], 0]),
  // debris: dark, opaque angular stone so it reads on both backgrounds
  rocks: () => g([0, '#4a3e34', 1], [0.85, '#3a3028', 1], [1, '#3a3028', 0]),
  chips: () => g([0, '#54463a', 1], [0.85, '#3c3229', 1], [1, '#3c3229', 0]),
  // vent jets: additive for the hot elements, alpha grit for earth and ice shards
  glints: (p, el) => (el === 'earth' ? HIDDEN : el === 'ice'
    ? g([0, p.jet[0], 1], [0.5, p.jet[1], 0.8], [1, p.jet[2], 0])
    : g([0, p.jet[0], 1], [0.35, p.jet[1], 1], [0.75, p.jet[2], 0.7], [1, p.jet[2], 0])),
  grit: (p, el) => (el === 'earth' ? g([0, p.jet[0], 1], [0.7, p.jet[1], 1], [1, p.jet[2], 0])
    : el === 'ice' ? g([0, '#e4f6fc', 0.95], [0.6, '#9ad4ea', 0.85], [1, '#5ec4e6', 0]) : HIDDEN),
  sparks: (p) => g([0, '#ffffff', 1], [0.25, p.seam[0], 1], [0.65, p.seam[1], 0.85], [1, p.seam[2], 0]),
  haze: () => g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [0.6, '#ffffff', 0.45], [1, '#ffffff', 0]),
};

type Layer = Emitter & { look: string };
const DEG = 180 / Math.PI;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Ground direction at `deg` around +y from +x (positive turns away from the camera). */
const ground = (deg: number): V3 => [r3(Math.cos(deg / DEG)), 0, r3(-Math.sin(deg / DEG))];

/** Held streaks drift this slowly (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.05;
/** Realistic crack textures (tools/textures/procedural/ground_crack.py): a fissure tile (black depth, light broken lip,
 *  side hairlines) running from the tile's centre to its +u edge, laid flat at each segment's start and turned along it,
 *  split in two layers (lip under, depth over) so overlapping tiles never cover each other's depth; and a lopsided
 *  crushed crater. */
const TILE_LIP = { file: 'textures/procedural/ground_fissure_tile_lip.png' } as const;
const TILE_DEPTH = { file: 'textures/procedural/ground_fissure_tile_depth.png' } as const;
const CRATER = { file: 'textures/procedural/ground_crack_b.png' } as const;
/** Low-poly rock chunk (an irregular four-sided pyramid), shared by pebbles, chips and rocks so they draw together. */
const ROCK = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.1, height: 0.7, segments: 4 };
/** A flat angular chip torn off the lip (a low five-sided pyramid, closed from above). */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.05, height: 0.28, segments: 5 };
/** Soft ragged ground flashes (same script): a broad, b long and thin. */
const FLASH_A = { file: 'textures/procedural/ground_flash_a.png' } as const;
const FLASH_B = { file: 'textures/procedural/ground_flash_b.png' } as const;
/** The rip runs forward at this speed (m/s). */
const RIP = 9;
/** Crack scale: the drawn path is this much longer than the step lengths below. */
const K = 1.22;
/** The whole crack is turned this far away from the camera (deg), so it runs into the view and stays in frame. */
const TURN = 28;

/** One crack segment: start point, direction (deg), length, width scale. */
interface Seg { at: V3; deg: number; len: number; w: number; t: number }
/** Walk a jagged path from `from`: [deg, len] steps; width tapers from w0 to w1; time grows with distance. */
function path(from: V3, t0: number, steps: [number, number][], w0: number, w1: number): Seg[] {
  const out: Seg[] = [];
  let at = from;
  let t = t0;
  steps.forEach(([deg, len], i) => {
    const w = w0 + ((w1 - w0) * i) / Math.max(1, steps.length - 1);
    len *= K;
    deg += TURN;
    out.push({ at, deg, len, w, t });
    const d = ground(deg);
    at = [r3(at[0] + d[0] * len), 0, r3(at[2] + d[2] * len)];
    t += len / RIP;
  });
  return out;
}
/** A velocity `fwd` m/s along the crack's heading, `side` across it (+ away from the camera), `up` m/s up. */
const along = (fwd: number, up: number, side = 0): V3 => {
  const f = ground(TURN), a = ground(TURN + 90);
  return [r3(f[0] * fwd + a[0] * side), up, r3(f[2] * fwd + a[2] * side)];
};
const endT = (s: Seg) => s.t + s.len / RIP;
const endOf = (s: Seg): V3 => { const d = ground(s.deg); return [r3(s.at[0] + d[0] * s.len), 0, r3(s.at[2] + d[2] * s.len)]; };

// The main run forward, jagged, slightly away from the camera; then branches off its joints, a tear behind, two stubs.
const MAIN = path([0, 0, 0], 0.03, [[10, 0.34], [-12, 0.3], [20, 0.33], [-4, 0.3], [24, 0.27], [-10, 0.25], [14, 0.2]], 1, 0.45);
const BRANCH_A = path(endOf(MAIN[1]!), endT(MAIN[1]!) + 0.02, [[58, 0.26], [34, 0.22], [66, 0.15]], 0.7, 0.35);
const BRANCH_B = path(endOf(MAIN[3]!), endT(MAIN[3]!) + 0.02, [[-48, 0.24], [-26, 0.2], [-52, 0.13]], 0.65, 0.3);
const BRANCH_C = path(endOf(MAIN[4]!), endT(MAIN[4]!) + 0.03, [[56, 0.2], [30, 0.12]], 0.5, 0.3);
const BACK = path([0, 0, 0], 0.05, [[172, 0.3], [150, 0.22], [176, 0.14]], 0.75, 0.35);
const STUBS = [...path([0, 0, 0], 0.04, [[104, 0.22], [80, 0.12]], 0.6, 0.35), ...path([0, 0, 0], 0.05, [[-100, 0.2], [-122, 0.12]], 0.6, 0.35)];
const SEGS: Seg[] = [...MAIN, ...BRANCH_A, ...BRANCH_B, ...BRANCH_C, ...BACK, ...STUBS];
/** Segments that throw chips as they open: the whole main run, the first joint of each branch and the tear behind. */
const CHIPPED: Seg[] = [...MAIN, BRANCH_A[0]!, BRANCH_B[0]!, BRANCH_C[0]!, BACK[0]!, BACK[1]!];

/** A streak lying on the ground from `s.at` along its direction; `over` extends it so neighbours overlap at joints. */
const lying = (id: string, look: string, s: Seg, width: number, over: number, life: number, tex: Emitter['render']['texture'], blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => {
  const d = ground(s.deg);
  const len = s.len * over;
  return {
    sub: true, id, look, anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: life, size: width, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [r3(-d[0] * CREEP), 0, r3(-d[2] * CREEP)],
    render: { mode: 'stretched', stretch: r3((len - width) / CREEP), texture: tex, blend, intensity, ...extra },
  };
};

/** Vents sit on these main-run joints (index into MAIN): smoke breathes out of them and their element spits out. */
const VENTS = [1, 3, 5];

const segLayers: Layer[] = SEGS.flatMap((s, i): Layer[] => {
  // the lip starts a hair back so the seam's head sits inside the dark tear, not on bare ground
  const subs: Layer[] = [
    ...([['lip', TILE_LIP, -2], ['pit', TILE_DEPTH, -1]] as const).map(([part, tex, order]): Layer => ({
      // the torn fissure lying flat on the ground: the tile's run covers the segment and overlaps the next joint
      sub: true, id: `${part}_${i}`, look: 'lip', anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
      lifetime: r3(2.4 - s.t), size: r3(2 * s.len * 1.18 * (0.8 + 0.2 * s.w)), rotation: s.deg, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.85], [0.04, 1], [1, 1]],
      render: { mode: 'horizontal', texture: tex, blend: 'alpha', intensity: 1, order, material: 'lip_tear' },
    })),
    lying(`seam_${i}`, 'seam', s, 0.13 * s.w + 0.04, 1.2, 1.15 - s.t * 0.5, 'spark', 'additive', 2.0, { material: 'seam_erode' }),
  ];
  const vent = MAIN.indexOf(s) >= 0 && VENTS.includes(MAIN.indexOf(s)) ? VENTS.indexOf(MAIN.indexOf(s)) : -1;
  if (vent >= 0) {
    const t0 = vent * 0.05;
    subs.push(
      {
        sub: true, id: `vent_${vent}`, look: 'vent', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
        bursts: [0.04, 0.16, 0.3, 0.48].map((t, k) => ({ time: r3(t + t0), count: k < 2 ? 2 : 1 })), lifetime: [1.0, 1.3], speed: [0.03, 0.08],
        size: [0.36, 0.46], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [],
        velocity: [0.05, 0.22, -0.03], sizeOverLifetime: [[0, 0.5], [0.35, 1.1], [1, 1.9]],
        render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
      },
      {
        sub: true, id: `glints_${vent}`, look: 'glints', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
        bursts: [{ time: 0.02, count: 6 }, { time: 0.14 + t0, count: 4 }, { time: 0.36 + t0, count: 4 }], lifetime: [0.25, 0.55], speed: [0.8, 2.0], size: [0.016, 0.03],
        shape: { type: 'cone', angle: 28, radius: 0.05 }, space: 'world', colorOverLifetime: [], gravity: 1.5,
        noise: { strength: 0.8, frequency: 3, scrollSpeed: 1.5, octaves: 2 },
        render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.2 },
      },
      {
        sub: true, id: `grit_${vent}`, look: 'grit', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
        bursts: [{ time: 0.01, count: 7 }, { time: 0.2 + t0, count: 3 }], lifetime: [0.45, 0.7], speed: [1.6, 2.6], size: [0.022, 0.04],
        shape: { type: 'cone', angle: 22, radius: 0.05 }, space: 'world', colorOverLifetime: [], gravity: 9.8,
        collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.4 },
        render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
      },
    );
  }
  const head = subs.map((l) => ({ trigger: 'death' as const, emitter: l.id }));
  // chipped segments also fire the one shared chips emitter where they open
  if (CHIPPED.includes(s)) head.push({ trigger: 'death' as const, emitter: 'chips' });
  // segments that start at the crater need no carrier: they ride a carrier that does not move
  const carrier: Layer = {
    id: `carrier_${i}`, look: 'carrier', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1,
    bursts: [{ time: 0, count: 1 }], speed: 0, lifetime: r3(Math.max(0.01, s.t)), size: 0.01, shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], velocity: [r3(s.at[0] / Math.max(0.01, s.t)), 0, r3(s.at[2] / Math.max(0.01, s.t))], subEmitters: head,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  };
  return [carrier, ...subs];
});

const layers: Layer[] = [
  {
    // the crater bite under the blow, ragged, stays
    id: 'crater', look: 'crater', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 2.4, size: 1.25, rotation: 200, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.03, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: CRATER, blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // anticipation: the ground under the blow darkens as the weight comes down
    id: 'press', look: 'press', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, size: 0.9, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.3], [1, 0.75]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'lip_erode' },
  },
  {
    // anticipation: loose pebbles hop on the trembling ground
    id: 'pebbles', look: 'pebbles', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.02, count: 4 }, { time: 0.07, count: 3 }], lifetime: [0.12, 0.16], speed: [0.4, 0.8], size: [0.03, 0.05], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.9, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: ROCK, texture: 'noise', blend: 'alpha', intensity: 1 },
  },
  ...segLayers,
  {
    // angular chips torn out of the lip wherever a chipped segment opens (one emitter fired by every such carrier): up at
    // about 45 degrees, mostly forward with the rip, land, bounce once, settle
    sub: true, id: 'chips', look: 'chips', anchor: 'target', loop: false, rate: 0, maxParticles: 5 * 12,
    bursts: [{ time: 0, count: 3 }, { time: 0.05, count: 2 }], lifetime: [0.75, 1.0], speed: [1.3, 2.3], size: [0.11, 0.2],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'cone', angle: 50, radius: 0.12 }, space: 'world', colorOverLifetime: [],
    velocity: along(0.4, 1.0), gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 }, sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // the dust blast at contact: up and out at about 45 degrees, mostly forward with the crack, then sinking and spreading
    id: 'blast', look: 'blast', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0, count: 8 }, { time: 0.04, count: 3 }], lifetime: [0.75, 1.0], speed: [0.3, 0.7], size: [0.26, 0.38], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: along(0.5, 0.7),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  ...([[MAIN[0]!, 2.9, 0.08, 0.85], [MAIN[3]!, 1.9, 0.18, 0.7], [BACK[0]!, 1.0, 0.06, 0.6]] as const).map(([seg, len, t, w], i): Layer => {
    // one continuous dust sheet lying low along the crack: it rolls out with the rip, swells and thins away smoothly
    const d = ground(seg.deg);
    return {
      id: `sheet_${i}`, look: 'sheet', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: t, count: 1 }],
      lifetime: 2.2 - t, size: w, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      velocity: [r3(-d[0] * CREEP), 0, r3(-d[2] * CREEP)], sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.5]],
      render: { mode: 'stretched', stretch: r3((len - w) / CREEP), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
    };
  }),
  {
    // rock chunks heaved up by the blow and along the first metre of the crack: arc, bounce once, settle
    id: 'rocks', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0, count: 9 }, { time: 0.06, count: 5 }], lifetime: [0.8, 1.2], speed: [1.4, 2.6], size: [0.12, 0.22],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'cone', angle: 45, radius: 0.2 }, space: 'world', colorOverLifetime: [],
    velocity: along(0.8, 0.8), gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.35 },
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // hot sparks off the contact, flung mostly forward in a fan, falling and skipping
    id: 'sparks', look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0, count: 22 }], lifetime: [0.3, 0.65], speed: [2.2, 4.5], size: [0.016, 0.03],
    shape: { type: 'cone', angle: 60, radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: along(1.4, 0.6), gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
  // the blow's light spilled flat along the ground for 1-2 frames: ragged smears (hot contact spot, torn lopsided
  // spill, raking fingers) of different sizes and angles, the long one along the crack, small ones sliding out
  ...([
    // [texture, size, rotation offset from the crack deg, slide forward m/s, slide side m/s, life s, intensity]
    [FLASH_B, 2.1, 0, 0, 0, 0.17, 1.15],
    [FLASH_A, 1.4, 128, -0.8, 0.6, 0.15, 0.8],
    [FLASH_B, 1.0, 63, 1.6, -0.9, 0.14, 0.65],
    [FLASH_A, 0.8, 205, -1.2, -1.0, 0.13, 0.5],
  ] as const).map(([tex, size, rot, fwd, side, life, intensity], i): Layer => ({
    id: `smear_${i}`, look: 'smear', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: life, size, rotation: TURN + rot, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: along(fwd, 0, side),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    render: { mode: 'horizontal', texture: tex, blend: 'additive', intensity, order: 1 },
  })),
  {
    // the ground lit around the contact, wide, dim, torn (never a soft disc), two or three frames
    id: 'pool', look: 'pool', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.2, size: 1.3, rotation: TURN + 170, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: FLASH_A, blend: 'additive', intensity: 0.9, order: -1 },
  },
  {
    id: 'core', look: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.1, size: 0.28, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 0.3, 0],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 1, material: 'flash_breakup' },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.02, count: 1 }],
    lifetime: 0.9, size: 1.5, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: along(0.4, 0.35),
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, LOOKS[l.look]!(PAL[el], el)]));
const emitters: Emitter[] = layers.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('earth')[e.id]! }));

export default defineEffect({
  id: 'ground_slam/crack',
  style: 'realistic',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'impact', start: 0.16, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // the seam's glow breaks into a ragged, broken line as it cools
    seam_erode: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 4, scroll: [0, 0] },
        { node: 'noise', scale: 3.5, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'dissolve', from: 0.02, to: 0.7, edge: 0.08, edgeColor: '#ffffff' },
      ],
    },
    // the torn lip and crater: ragged edges, eaten away slowly at the end
    lip_erode: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
        { node: 'soft', distance: 0.1 },
      ],
    },
    // smoke and dust: warped soft blobs whose edges are eaten by noise as they thin
    smoke: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
        { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.22, edge: 0.45, edgeColor: '#4a4038' },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // the torn fissure decal: crisp (no soft fade, it lies on the ground), eaten away by noise only at the very end
    lip_tear: {
      nodes: [
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.25, edge: 0.04, edgeColor: '#2a2420' },
      ],
    },
    flash_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.25, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 2, seed: 2 },
        { node: 'dissolve', from: 0, to: 0.5, edge: 0.1, edgeColor: '#ffffff' },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'split', anchor: 'target', phase: 'impact', color: 'element', range: 2.5, intensity: [[0, 3], [0.2, 1.4], [0.6, 0.6], [1, 0.2]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.07 } },
});
