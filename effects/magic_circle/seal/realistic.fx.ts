// magic_circle/seal, realistic (fire, ice; defensive): a glyph ring closes round the target on the ground and locks
// with a flash, then burns out. No clean rings, no vector shapes: every mark is light burned into the ground.
// Anticipation: a few soft, tapering arcs of light (crescent meshes at uneven turns, overlapping so their sum is a
// broken, knotted band) close in from wide round the target, dim and deep-coloured, warped and noise-eaten so their
// edges char. A faint uneven ground glow gathers under them (no refraction haze: over the scorch it read as pale fog).
// Lock: the band flares white-hot and settles to the element's mid colour, a soft hot core flashes over the centre for
// about two sampled frames (the brightest beat) under a light kick, and five rune marks of two shapes burn into the
// ground just inside the band at uneven angles, sizes and heat (each a ragged charred outline with a warped hot line in
// it, mottled hot and dim by noise, with a soft glow bleeding onto the ground under it). The energy kicks low dust
// puffs out along the ground (soot-ramped for fire, cold-ramped frost dust for ice) and throws chips that arc, land,
// settle and fade (charred stone for fire, pale ice shards for ice), and a few spark jets (fire: blackbody streaks
// cooling to a warm orange body; ice: white-blue glints).
// Hold: runes and band flicker unevenly; fire: small flame tongues catch at uneven spots along the band (the generated
// torch clip on a blackbody ramp), embers rise and soot (pre-lit smoke_column a/b on a dark-to-lit ramp) climbs and
// leans; ice: snow motes sift down and a cold slate vapour creeps low and rises slowly. Dissipation: the runes and band
// char away, the light dies, the smoke drifts on over a soft scorch (fire) or dark frost stain (ice) decal that stays
// to the end.
// Defensive tier: medium size, muted ramps. Elevated rig view. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Low-saturation tier: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const y = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (y - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c, i) => mute(c, i === 4 ? 0.1 : 0.3)) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light (muted for the defensive tier). */
const RAMPS: Record<'fire' | 'ice', Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  ice: muted(['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff']),
};

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const COLUMN_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COLUMN_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Rune shapes: the fat outline is burned in as a charred mark, the thin core glows as the hot line in it. */
const rune = (name: string, part: 'core' | 'out') => ({ file: `textures/toon/rune_${name}_${part}.png` });
/** The torch clip: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

const END = 3.4;
/** The arcs meet and the seal locks (a sampled frame falls 0.05 s after it). */
const LOCK = 0.66;
const HOLD = LOCK + 0.25;
const OUT = 2.6;
/** Band radius (m). */
const R = 1.0;
const CARRY = 0.05;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
const hideIf = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));

/** Uneven glyph sites inside the band: [angle (deg), distance (m), size (m), rune shape, birth after the lock (s)]. */
const RUNES: [number, number, number, string, number][] = [
  [22, 0.64, 0.6, 'dagaz', 0.02],
  [91, 0.56, 0.52, 'othala', 0.07],
  [158, 0.66, 0.54, 'othala', 0.04],
  [227, 0.6, 0.49, 'dagaz', 0.1],
  [301, 0.62, 0.48, 'dagaz', 0.06],
];
/** Per rune: [rotation jitter (deg), heat (peak alpha of the hot line)]: uneven, never stamped copies. */
const RUNE_VAR: [number, number][] = [[-14, 1], [19, 0.72], [-4, 0.9], [27, 0.62], [-22, 0.82]];
/** Fire: spots along the band where flame tongues catch [angle (deg), rate (/s), first burst (s into hold)]. */
const LICKS: [number, number, number][] = [[48, 1.6, 0.05], [134, 2.3, 0.0], [205, 1.4, 0.15], [272, 0.9, 0.45], [338, 1.3, 0.25]];

const look = (el: 'fire' | 'ice'): Record<string, Gradient> => {
  const p = RAMPS[el];
  const fire = el === 'fire';
  const char = fire ? '#2a1810' : '#1a2a36';
  const life = END - 0.02;
  const k = (t: number) => t / life;
  const runeLife = (t0: number) => END - 0.12 - (LOCK + t0 + CARRY);
  const out: Record<string, Gradient> = {
    // Residue: scorch (fire) or frost crust (ice) under everything; it is in place when the seal locks and stays.
    mark: fire
      ? g([[0, '#1e1512', 0], [0.12, '#1e1512', 0.62], [0.85, '#1e1512', 0.52], [1, '#1e1512', 0.38]])
      : g([[0, '#243a4c', 0], [0.12, '#243a4c', 0.55], [0.85, '#2a4254', 0.5], [1, '#2a4254', 0.36]]),
    // Ground glow bleeding out under the band: gathers in the anticipation, flares at the lock, breathes, dies.
    bleed: g([[0, p[1], 0], [k(LOCK - 0.05), p[1], 0.1], [k(LOCK + 0.02), p[2], 0.2], [k(LOCK + 0.3), p[1], 0.09],
      [k(1.4), p[1], 0.06], [k(1.8), p[1], 0.07], [k(OUT + 0.2), p[1], 0.04], [1, p[1], 0]]),
    // The arcs: dim and deep while closing, white-hot at the lock, flickering at the mid colour, charring away.
    arcs_b: g([[0, p[1], 0], [k(0.1), p[2], 0.95], [k(LOCK - 0.08), p[3], 1], [k(LOCK), '#ffffff', 1],
      [k(LOCK + 0.25), p[3], 0.9], [k(1.25), p[2], 0.8], [k(2.4), p[3], 0.7], [1, p[1], 0.1]]),
    arcs: g([[0, p[1], 0], [k(0.08), p[2], 1], [k(LOCK - 0.08), p[3], 1], [k(LOCK), '#ffffff', 1],
      [k(LOCK + 0.25), p[3], 0.95], [k(1.45), p[2], 0.72], [k(2.6), p[3], 0.75], [1, p[1], 0.1]]),
    // The lock: a hot core over the centre, cooling over two to three sampled frames.
    core: g([[0, '#ffffff', 1], [0.2, p[4], 0.9], [0.45, p[3], 0.5], [0.75, p[2], 0.2], [1, p[1], 0]]),
    // Lock: low dust kicked out along the ground (warm dust or frost dust: a tint over the dust ramp).
    dust: hideIf(fire, g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.65], [0.5, '#ffffff', 0.4], [1, '#ffffff', 0]])),
    dust_ice: hideIf(!fire, g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.5], [0.5, '#ffffff', 0.28], [1, '#ffffff', 0]])),
    // Lock: chips flung out, arcing, landing, settling and fading (charred stone with a lit top, or ice).
    chips: fire
      ? g([[0, '#fff0d8', 1], [0.15, '#f0c8a8', 1], [0.5, '#c8a48c', 1], [0.75, '#c8a48c', 0.55], [1, '#c8a48c', 0]])
      : g([[0, '#f2fcff', 1], [0.15, '#c4e2f2', 1], [0.5, '#8ab4cc', 0.95], [0.75, '#8ab4cc', 0.6], [1, '#8ab4cc', 0]]),
    // Lock: spark jets (fire: blackbody cooling to a dark red body; ice: white-blue cooling to steel).
    sparks: fire
      ? g([[0, '#fff4dc', 1], [0.15, '#f8c070', 1], [0.5, '#e08838', 1], [0.8, '#c0642a', 0.8], [1, '#a85424', 0]])
      : g([[0, '#ffffff', 1], [0.2, '#d8f0fa', 1], [0.55, '#7ab4d4', 0.9], [1, '#3a6a8a', 0]]),
    // Hold: embers rising (fire) or snow sifting down (ice).
    embers: hideIf(fire, g([[0, '#ffe0a0', 0], [0.1, '#ffc060', 1], [0.6, '#e8843a', 0.9], [1, '#c0602a', 0]])),
    snow: hideIf(!fire, g([[0, '#f2fcff', 0], [0.15, '#f2fcff', 0.95], [0.7, '#c8e6f4', 0.8], [1, '#a8d0e6', 0]])),
    // Hold: fire tongues along the band (the clip carries the shading on its blackbody ramp).
    flames: hideIf(fire, g([[0, '#ffffff', 0], [0.2, '#ffffff', 0.9], [0.7, '#ffffff', 0.7], [1, '#ffffff', 0]])),
    // Smoke: soot rising (fire, white tint on the soot ramp) or cold slate vapour creeping (ice, a cool tint).
    soot_a: hideIf(fire, g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.3], [0.45, '#ffffff', 0.5], [0.75, '#ffffff', 0.32], [1, '#ffffff', 0]])),
    soot_b: hideIf(fire, g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.25], [0.45, '#ffffff', 0.45], [0.75, '#ffffff', 0.28], [1, '#ffffff', 0]])),
    vapour: hideIf(!fire, g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.22], [0.45, '#ffffff', 0.4], [0.75, '#ffffff', 0.26], [1, '#ffffff', 0]])),
  };
  RUNES.forEach(([, , , , t0], i) => {
    const L = runeLife(t0);
    const r = (t: number) => Math.min(1, t / L);
    // Burns in white-hot, settles to a hot mid, flickers unevenly, chars away.
    const h = RUNE_VAR[i]![1];
    out[`rune${i}`] = g([[0, '#ffffff', 0], [r(0.04), '#ffffff', h], [r(0.25), p[3], 0.9 * h], [r(0.5 + 0.09 * i), p[2], 0.5 * h],
      [r(0.75 + 0.06 * i), p[3], 0.85 * h], [r(1.2), p[2], 0.45 * h], [r(1.9 - 0.1 * i), p[3], 0.7 * h], [1, p[1], 0]]);
    // The charred mark the rune leaves: dark, eroded, there from the burn-in to the end.
    out[`char${i}`] = g([[0, char, 0], [r(0.06), char, 0.72], [r(1.5), char, 0.6], [1, char, 0]]);
    out[`glow${i}`] = g([[0, p[4], 0], [r(0.04), p[4], 0.45], [r(0.3), p[3], 0.18], [r(0.9), p[2], 0.15], [r(1.3), p[3], 0.19], [r(OUT - LOCK - t0), p[2], 0.12], [1, p[1], 0]]);
  });
  RUNES.forEach((_, i) => (out[`seed${i}`] = none));
  LICKS.forEach((_, i) => (out[`lick${i}`] = none));
  return out;
};

const at = { anchor: 'source' as const, loop: false, rate: 0 };
const one = (time: number) => ({ ...at, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Bleed layer render (the ground glow, rune glows and the hidden seeds share it: one batch). */
const bleedRender = { mode: 'horizontal' as const, texture: 'soft_circle' as const, blend: 'additive' as const, intensity: 1, material: 'glow', order: -1 };

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // ---- residue under everything: a soft scorch or frost patch on the ground ----
  {
    ...one(0.35), id: 'mark', phase: 'anticipation', lifetime: END - 0.37, size: 2.6, rotation: 40, space: 'world',
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  // ---- the ground glow bleeding out under the band ----
  { ...one(0), id: 'bleed', phase: 'anticipation', lifetime: END - 0.02, size: 2.1, rotation: 15, space: 'world',
    sizeOverLifetime: [[0, 1.3], [LOCK / END, 1], [1, 0.9]], render: bleedRender },
  // ---- smoke (behind the marks): soot columns (fire) or cold vapour (ice) off the band ----
  // Sub-emitted by the one flame spot at the back of the band (lick1): every tongue that catches there feeds a puff
  // into the same rising, leaning column (soot for fire, cold vapour for ice), so it reads as one column fed by fire.
  ...(['soot_a', 'soot_b', 'vapour'] as const).map((id): Omit<Emitter, 'colorOverLifetime'> => {
    const ice = id === 'vapour';
    const b = id.endsWith('_b');
    return {
      ...at, id, sub: true, maxParticles: 9, bursts: [{ time: 0, count: 1 }],
      lifetime: ice ? [2.0, 2.4] : [1.9, 2.3], speed: 0, size: ice ? [0.9, 1.15] : b ? [0.85, 1.05] : [0.65, 0.85], rotation: [-8, 8],
      shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: ice ? [0.07, 0.14, 0] : [0.06, 0.4, 0],
      sizeOverLifetime: [[0, 0.35], [0.4, 0.9], [1, 1.5]],
      textureSheet: { cols: 8, rows: 8, frames: 56, mode: 'lifetime', cycles: 1 },
      render: { mode: 'billboard', texture: b ? COLUMN_B : COLUMN_A, blend: 'alpha', intensity: 1, material: ice ? 'vapour' : 'smoke', order: -1 },
    };
  }),
  // ---- the closing arcs, which stay as the band: two long soft tapering crescents at uneven turns and radii,
  // overlapping into knots, never one clean ring (each mesh emitter is its own draw call) ----
  ...([['arcs', 18, 1.08, 0.34, 205], ['arcs_b', 197, 1.0, 0.2, 152]] as const).map(([id, yaw, r, w, arc]): Omit<Emitter, 'colorOverLifetime'> => ({
    ...one(0), id, phase: 'anticipation', lifetime: END - 0.02, size: 1, space: 'local', rotation3d: [0, yaw, 0],
    sizeOverLifetime: id === 'arcs'
      ? [[0, 1.5], [0.06, 1.22], [0.13, 1.1], [(LOCK - 0.04) / END, 1.02], [LOCK / END, 0.98], [(LOCK + 0.1) / END, 1.01], [1, 0.97]]
      : [[0, 1.66], [0.08, 1.58], [0.15, 1.38], [(LOCK - 0.04) / END, 1.04], [LOCK / END, 0.97], [(LOCK + 0.1) / END, 1.0], [1, 0.96]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: R * r, width: w, arc, segments: 64 },
      texture: 'soft_circle', blend: 'alpha', intensity: 1, cull: 'none', material: 'band',
    },
  })),
  // ---- the runes, placed by hidden seeds; each burns into the ground with a glow bleeding under it ----
  ...RUNES.map(([deg, d, , , t0], i): Omit<Emitter, 'colorOverLifetime'> => {
    const a = (deg * Math.PI) / 180;
    return {
      ...one(t0), id: `seed${i}`, phase: 'impact', lifetime: CARRY, size: 0.01, space: 'world',
      velocity: carry([Math.cos(a) * d, 0.01, -Math.sin(a) * d], CARRY),
      subEmitters: [{ trigger: 'death', emitter: `glow${i}` }, { trigger: 'death', emitter: `char${i}` }, { trigger: 'death', emitter: `rune${i}` }],
      render: bleedRender,
    };
  }),
  ...RUNES.map(([deg, , size, , t0], i): Omit<Emitter, 'colorOverLifetime'> => ({
    ...one(0), sub: true, id: `glow${i}`, lifetime: END - 0.12 - (LOCK + t0 + CARRY), size: size * 1.45, rotation: deg * 1.7, space: 'world',
    sizeOverLifetime: [[0, 0.7], [0.05, 1.1], [0.2, 1], [1, 0.9]], render: bleedRender,
  })),
  ...RUNES.map(([deg, , size, name, t0], i): Omit<Emitter, 'colorOverLifetime'> => ({
    ...one(0), sub: true, id: `char${i}`, lifetime: END - 0.12 - (LOCK + t0 + CARRY), size: size * 1.12, rotation: 90 - deg + RUNE_VAR[i]![0],
    space: 'world', sizeOverLifetime: [[0, 0.9], [0.06, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: rune(name, 'out'), blend: 'alpha', intensity: 1, material: 'char', order: -1 },
  })),
  ...RUNES.map(([deg, , size, name, t0], i): Omit<Emitter, 'colorOverLifetime'> => ({
    ...one(0), sub: true, id: `rune${i}`, lifetime: END - 0.12 - (LOCK + t0 + CARRY), size, rotation: 90 - deg + RUNE_VAR[i]![0],
    space: 'world', sizeOverLifetime: [[0, 1.2], [0.05, 1], [1, 0.97]],
    render: { mode: 'horizontal', texture: rune(name, 'core'), blend: 'alpha', intensity: 1, material: 'glyph' },
  })),
  // ---- fire: flame tongues catching at uneven spots along the band ----
  ...LICKS.map(([deg, rate, t0], i): Omit<Emitter, 'colorOverLifetime'> => {
    const a = (deg * Math.PI) / 180;
    return {
      ...at, id: `lick${i}`, phase: 'hold', loop: false, rate, bursts: [{ time: t0, count: 1 }], speed: 0, maxParticles: 6,
      shape: { type: 'point' }, lifetime: CARRY, size: 0.01, space: 'world',
      velocity: carry([Math.cos(a) * R * 0.97, 0.02, -Math.sin(a) * R * 0.97], CARRY),
      subEmitters: i === 1
        ? [{ trigger: 'death', emitter: 'flames' }, { trigger: 'death', emitter: 'soot_a' }, { trigger: 'death', emitter: 'soot_b' }, { trigger: 'death', emitter: 'vapour' }]
        : [{ trigger: 'death', emitter: 'flames' }],
      render: bleedRender,
    };
  }),
  {
    ...at, id: 'flames', sub: true, speed: 0, maxParticles: 24, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.08 },
    lifetime: [0.55, 1.0], size: [0.28, 0.5], rotation: [-7, 7], space: 'world', velocity: [0, 0.08, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0.55]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'flame' },
  },
  // ---- lock: dust kicked out low along the ground (soot-ramped for fire, cold-ramped frost dust for ice; each shares
  // its smoke batch) ----
  ...(['dust', 'dust_ice'] as const).map((id): Omit<Emitter, 'colorOverLifetime'> => ({
    ...at, id, phase: 'impact', maxParticles: 8, bursts: [{ time: 0.0, count: 4 }, { time: 0.06, count: 3 }],
    lifetime: [0.9, 1.3], speed: [0.35, 0.6], size: id === 'dust' ? [0.5, 0.75] : [0.4, 0.6], rotation: [-10, 10], shape: { type: 'circle', radius: R },
    space: 'world', velocity: [0, 0.12, 0], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, frames: 56, mode: 'lifetime', cycles: 1 },
    render: id === 'dust'
      ? { mode: 'billboard', texture: COLUMN_B, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 }
      : { mode: 'billboard', texture: COLUMN_A, blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  })),
  // ---- lock: chips flung out, arcing, landing, settling, fading and shrinking ----
  {
    ...at, id: 'chips', phase: 'impact', maxParticles: 8, bursts: [{ time: 0.01, count: 7 }],
    lifetime: [1.0, 1.3], speed: [0.6, 1.3], size: [0.07, 0.11], rotation: [0, 360], shape: { type: 'circle', radius: R * 0.95 },
    space: 'world', velocity: [0, 2.1, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.25, dampen: 0.8, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 1], [0.55, 1], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  // ---- lock: spark jets off the band ----
  {
    ...at, id: 'sparks', phase: 'impact', maxParticles: 20, bursts: [{ time: 0, count: 10 }, { time: 0.05, count: 6 }],
    lifetime: [0.35, 0.7], speed: [0.4, 1.4], size: [0.025, 0.04], shape: { type: 'circle', radius: R },
    space: 'world', velocity: [0, 2.6, 0], gravity: 6, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.11, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
  },
  // ---- hold: embers rising (fire) or snow motes sifting down (ice) ----
  {
    ...at, id: 'embers', phase: 'hold', loop: false, rate: 9, bursts: [{ time: 0, count: 4 }], maxParticles: 24,
    lifetime: [0.9, 1.5], speed: [0, 0.1], size: [0.018, 0.028], shape: { type: 'circle', radius: R }, space: 'world',
    velocity: [0.08, 0.55, 0], noise: { strength: 0.5, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.11, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
  },
  {
    ...at, id: 'snow', phase: 'hold', loop: false, rate: 8, bursts: [{ time: 0, count: 5 }], maxParticles: 24,
    lifetime: [1.2, 1.8], speed: [0, 0.05], size: [0.03, 0.05], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0.05, -0.18, 0], noise: { strength: 0.3, frequency: 1.1, scrollSpeed: 0.3, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  // ---- lock: the hot core over the centre ----
  {
    ...one(0), id: 'core', phase: 'impact', lifetime: 0.6, size: 0.55, rotation: [0, 360], space: 'world',
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
];

const ELEMENTS = { fire: look('fire'), ice: look('ice') };

/** Torch clip brightness -> desaturated blackbody (defensive: muted). */
const BLACKBODY = g([[0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]]);
/** Column brightness -> soot greys (dark; never pale). */
const SOOT = g([[0, '#2a1a12', 1], [0.3, '#383028', 1], [0.6, '#6a605a', 1], [0.85, '#9e938a', 1], [1, '#c2b6aa', 1]]);
/** The same for cold vapour (ice): slate blue-grey, never pale. */
const COLD = g([[0, '#18222c', 1], [0.3, '#2c3a46', 1], [0.6, '#56697a', 1], [0.85, '#8a9eae', 1], [1, '#b4c4d0', 1]]);

export default defineEffect({
  id: 'magic_circle/seal',
  style: 'realistic',
  taxonomy: { role: 'magic_circle', attach: ['area'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LOCK },
    { name: 'impact', start: LOCK, end: HOLD },
    { name: 'hold', start: HOLD, end: OUT },
    { name: 'dissipation', start: OUT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: ELEMENTS.fire }, ice: { gradients: ELEMENTS.ice } },
  materials: {
    // Band: the soft crescents warped and mottled hot and dim, charring away at their low patches over the life.
    band: { nodes: [
      { node: 'distortion', strength: 0.5, scale: 2.4, scroll: [0.05, 0.1] },
      { node: 'noise', scale: 2.8, scroll: [0.06, 0.1], octaves: 4, seed: 11 },
      { node: 'ramp', input: 'mask', gradient: 'element' },
      { node: 'dissolve', from: 0.3, to: 0.6, edge: 0.3, edgeColor: '#3a1608' },
    ] },
    // Glyph: the rune strokes warped as if burned by hand, mottled hot and dim, charring at broken edges.
    glyph: { nodes: [
      { node: 'distortion', strength: 0.026, scale: 2.2, scroll: [0.04, 0.06] },
      { node: 'noise', scale: 2.4, scroll: [0.12, 0.08], octaves: 3, seed: 4 },
      { node: 'ramp', input: 'mask', gradient: 'element' },
      { node: 'dissolve', from: 0.02, to: 0.32, edge: 0.07, edgeColor: '#1a0f0a' },
    ] },
    // Char: the rune's fat outline as a scorched mark, warped and eaten by noise into a ragged smudge.
    char: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 2.2, scroll: [0, 0] },
      { node: 'noise', scale: 2.2, scroll: [0.01, 0.01], octaves: 4, seed: 8 },
      { node: 'dissolve', from: 0.3, to: 0.5, edge: 0.35, edgeColor: '#000000' },
      { node: 'soft', distance: 0.15 },
    ] },
    // Ground glow: warped and mottled, fading to nothing at its low patches (no clean disc).
    glow: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.9, scroll: [0.03, 0.08], octaves: 3, seed: 3 },
      { node: 'dissolve', from: 0.22, to: 0.3, edge: 0.4, edgeColor: '#000000' },
      { node: 'soft', distance: 0.3 },
    ] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.03, scale: 3.5, scroll: [0, -0.4] }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.2 }] },
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.4 }] },
    vapour: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD }, { node: 'soft', distance: 0.4 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! }) as Emitter),
  lights: [
    { id: 'gather', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [1, 0.35]], range: 3 },
    { id: 'lock', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 1.4], [0.3, 0.7], [1, 0.5]], range: 3 },
    { id: 'hold', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 0.5], [0.2, 0.35], [0.35, 0.5], [0.55, 0.32], [0.75, 0.45], [1, 0.3]], range: 3 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 0.3], [0.5, 0.1], [1, 0]], range: 3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 22, seconds: 0.08 }] },
});
