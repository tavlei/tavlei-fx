// weather/storm, realistic (lightning; idle): a thunderstorm over the whole view. Driving rain slanted by a strong wind
// (blue-grey streaks in two depths, a mid volume and a far sheet across the frame); once per loop the clouds flicker
// from inside (a dim cool glow, high at the left), and later the strike: a big branching bolt (procedural jagged
// channel with forks, textures/procedural/storm_bolt.png, white value, over a violet rim of the same channel,
// storm_bolt_rim.png, so it reads on a bright sky too) cracks from the cloud to the ground right of the target and
// flashes for one frame, then a dimmer afterglow flicker, then is gone. With it the rain near the bolt catches the light,
// the wet ground under it glows in a soft uneven pool, and sparks crackle where it lands. Later a smaller, fainter
// strike far back at the left; rain splashes on the ground all the time. No sky-flash quad: a big soft glow reads as a grey smudge on a light ground. The rain is a dark blue-grey
// in thick streaks, so it reads on dark and light ground alike. The bolt core is the brightest thing in the effect (the peak).
// Loop: steady rates whose count per loop period is a whole number, random start positions; the lightning is bursts
// inside the loop phase, which repeat every period. Intro: a prewarm burst of the steady layers, so frame 1 already
// shows the storm; frame 12 (outro, still raining at the loop rate) matches it. Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp: #1e1a44 #5148c8 #8fa8ff #cfe0ff #fbfcff. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
/** Rain: a cool blue-grey, mid value so it reads on both grounds. */
const RAIN = '#506985';
const RAIN_FAR = '#435b72';
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
/** Lightning times inside the loop period (s from the loop start): the cloud flicker, then the bolt. */
const FLICKER_AT = 0.9;
const BOLT_AT = 2.18;
/** A second, distant strike late in the loop: smaller, fainter, far back at the left (rhythm: near crack, far echo). */
const FAR_BOLT_AT = 3.45;
/** Driving rain: strong wind to the right (m/s). */
const FALL: [number, number, number] = [2.6, -8, 0];
const HIT = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const fadeLine = (color: string, a: number): Gradient => g([0, color, 0], [0.12, color, a], [0.85, color, a], [1, color, 0]);
const prewarmed = (gr: Gradient): Gradient => gr.map((k, i) => (i === 0 ? { ...k, a: gr[1]!.a } : k));

/** A steady layer: intro copy (prewarm burst, already at full alpha), loop, outro copy (keeps the loop rate). */
const both = (e: Emitter, introBurst: number): Emitter[] => [
  { ...e, id: `${e.id}_in`, phase: 'intro', bursts: [{ time: 0, count: introBurst }], colorOverLifetime: prewarmed(e.colorOverLifetime) },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_out`, phase: 'outro', loop: false },
];

const rain = (id: string, o: Pick<Emitter, 'rate' | 'size' | 'shape' | 'maxParticles' | 'colorOverLifetime'> & { stretch: number }): Emitter => {
  const { stretch, ...rest } = o;
  return {
    id, anchor: 'source', loop: true, lifetime: [0.7, 0.8], speed: 0, bursts: [], space: 'world', velocity: FALL,
    collision: HIT, ...rest,
    render: { mode: 'stretched', stretch, texture: 'streak', blend: 'alpha', intensity: 1 },
  };
};

/** Seconds an invisible carrier flies from the placement point to where a lightning layer shows; it dies there and its
 * death fires the layer (a sub emitter), so the lightning sits up in the sky or at the side, not on the target. */
const CARRY = 0.25;
/** The carrier of a lightning moment: a burst inside the loop (repeats every period), reaching `to` (offset, m). */
const carrier = (id: string, at: number, to: [number, number, number], subs: string[]): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: at - CARRY, count: 1 }],
  lifetime: CARRY, size: 0.01, shape: { type: 'point' }, space: 'world',
  velocity: [to[0] / CARRY, to[1] / CARRY, to[2] / CARRY], colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
/** A lightning layer fired by a carrier's death. */
const flash = (id: string, o: Partial<Emitter> & Pick<Emitter, 'lifetime' | 'size' | 'colorOverLifetime' | 'render'>): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
/** Where the lightning is, relative to the placement point (0, 1, 0 in the rig): the flicker high at the left, the bolt
 * to the right and back. A stretched particle trails back from its head, so the bolt particle sits at its foot, on the
 * ground, and the channel runs up from there into the cloud. */
const FLICKER_POS: [number, number, number] = [-1.3, 1.7, -2.5];
const BOLT_POS: [number, number, number] = [0.9, -1, -0.4];
const BOLT_FOOT = BOLT_POS;
const FAR_BOLT_POS: [number, number, number] = [-1.7, -0.98, -3.2];
/** How long the bolt lives (s): one bright frame, then a dimmer afterglow flicker, then gone. Its width, its slow
 * downward drift (it barely slides, so its shape holds), and its length (stretch, m per m/s: drift x stretch adds about 2.28 m). */
const STRIKE = 1.1;
const BOLT_W = 1.86;
const BOLT_V: [number, number, number] = [0.006, -0.075, 0];
const BOLT_LEN = 30.3;
/** Lit rain: the lightning ramp's pale blue, a touch deeper so it reads on a light ground too. */
/** Bolt rim: the lightning ramp's deep indigo, a step lighter than its darkest key. */
const RIM = '#27165a';
const LIT = '#6078c8';
/** The bolt's alpha rhythm, scaled to a peak: the flash, a quick drop to an afterglow, one weaker flicker, fade. */
const pulses = (color: string, peak: number): Gradient => g(
  [0, color, peak], [0.095, color, 0.91 * peak], [0.23, color, 0.24 * peak], [0.39, color, 0.15 * peak], [0.49, color, 0.82 * peak],
  [0.65, color, 0.4 * peak], [0.8, color, 0.15 * peak], [1, color, 0],
);

const emitters: Emitter[] = [
  // Cloud flicker: the cloud lit from inside, high up at the left: a dim cool glow that pulses twice.
  carrier('flicker_at', FLICKER_AT, FLICKER_POS, ['glow']),
  flash('glow', {
    lifetime: 0.5, size: 2.0, rotation: [0, 360],
    colorOverLifetime: g([0, L[2], 0], [0.08, L[3], 0.34], [0.25, L[2], 0.1], [0.4, L[3], 0.28], [0.6, L[2], 0.06], [1, L[1], 0]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'cloud', order: -1 },
  }),
  // Far sheet: faint short streaks across the whole frame.
  ...both(rain('far', {
    rate: 540, maxParticles: 720, size: [0.02, 0.024], shape: { type: 'circle', radius: 3.6 },
    colorOverLifetime: fadeLine(RAIN_FAR, 0.65), stretch: 0.06,
  }), 160),
  // Lit rain: only the rain near the bolt catches its light (pale blue streaks round the channel, fading with it).
  carrier('lit_at', BOLT_AT, [BOLT_FOOT[0], BOLT_FOOT[1] + 1.5, BOLT_FOOT[2]], ['lit_rain']),
  {
    id: 'lit_rain', sub: true, anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 320,
    bursts: [{ time: 0, count: 124 }, { time: 0.4, count: 64 }],
    lifetime: [0.4, 0.5], size: [0.026, 0.049], shape: { type: 'sphere', radius: 1.5 }, space: 'world', velocity: FALL,
    collision: HIT, colorOverLifetime: g([0, LIT, 0.9], [0.3, LIT, 0.45], [1, LIT, 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // The bolt: a big jagged channel, tapering, with many thin forks, from the cloud to the ground right of the target:
  // one bright flash frame, then a dimmer afterglow flicker, then gone.
  carrier('bolt_at', BOLT_AT, BOLT_POS, ['bolt_rim', 'bolt']),
  // Rim: the same channel a little wider (storm_bolt_rim.png), alpha-blended in the ramp's deep indigo under the white core:
  // a violet fringe on a dark sky, an edge that keeps the bolt readable on a bright one.
  flash('bolt_rim', {
    lifetime: STRIKE, size: BOLT_W, velocity: BOLT_V,
    colorOverLifetime: pulses(RIM, 1),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001 },
    render: { mode: 'stretched', stretch: BOLT_LEN, texture: BOLT_RIM, blend: 'alpha', intensity: 1 },
  }),
  flash('bolt', {
    lifetime: STRIKE, size: BOLT_W, velocity: BOLT_V,
    colorOverLifetime: g([0, L[4], 1], [0.095, L[4], 0.91], [0.23, L[3], 0.24], [0.39, L[2], 0.15], [0.49, L[3], 0.82], [0.65, L[2], 0.4], [0.8, L[2], 0.15], [1, L[1], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001 },
    render: { mode: 'stretched', stretch: BOLT_LEN, texture: BOLT, blend: 'additive', intensity: 1.72, order: 1 },
  }),
  // Crackle: a short spray of sparks where the bolt lands.
  carrier('bolt_foot', BOLT_AT + 0.02, BOLT_FOOT, ['crackle']),
  {
    id: 'crackle', sub: true, anchor: 'source', loop: false, rate: 0, maxParticles: 24,
    lifetime: [0.15, 0.35], speed: [1.2, 3], size: [0.04, 0.065], bursts: [{ time: 0, count: 18 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 1.6, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    colorOverLifetime: g([0, L[4], 1], [0.5, L[3], 0.9], [1, L[2], 0]),
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
  // Ground light: where the bolt lands, the wet ground lit in a soft, uneven pool that fades with distance: a faint wide
  // pool and a smaller brighter one off-centre, lying on the ground, dying with the bolt (never a hard white disc).
  carrier('bolt_ground', BOLT_AT, BOLT_FOOT, ['ground_lit', 'impact_wave']),
  // A short indigo pressure ring locates the contact even when additive light clips on bright ground.
  flash('impact_wave', {
    lifetime: .42, size: 1.46,
    sizeOverLifetime: [[0, .08], [.34, .68], [1, 1]],
    colorOverLifetime: g([0, L[1], .9], [.33, L[1], .54], [1, L[2], 0]),
    render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1 },
  }),
  carrier('bolt_ground2', BOLT_AT, [BOLT_FOOT[0] + 0.25, BOLT_FOOT[1], BOLT_FOOT[2] + 0.15], ['ground_lit2']),
  flash('ground_lit', {
    lifetime: STRIKE, size: 3.4, sizeOverLifetime: [[0, 0.8], [0.2, 1], [1, 1.05]],
    colorOverLifetime: g([0, L[2], 0.29], [0.25, L[2], 0.06], [0.52, L[2], 0.09], [1, L[1], 0]),
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 0 },
  }),
  flash('ground_lit2', {
    lifetime: STRIKE * 0.8, size: 1.3,
    colorOverLifetime: g([0, L[3], 0.2], [0.3, L[2], 0.07], [0.6, L[2], 0.1], [1, L[1], 0]),
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 0 },
  }),
  // Far strike: a smaller, fainter bolt far back at the left, one flicker, so the two strikes differ in scale and place.
  carrier('far_bolt_at', FAR_BOLT_AT, FAR_BOLT_POS, ['far_bolt_rim', 'far_bolt']),
  // Early in the loop the cloud flicker also drops a thin far strike, so the loop has three beats: a far flicker, the
  // big near crack, a far echo.
  carrier('flicker_bolt_at', FLICKER_AT + 0.05, [-0.6, -0.98, -4.2], ['far_bolt_rim', 'far_bolt']),
  flash('far_bolt_rim', {
    lifetime: 0.7, size: 0.82, velocity: [-0.02, -0.3, 0],
    colorOverLifetime: g([0, RIM, 0.85], [0.2, RIM, 0.35], [0.35, RIM, 0.8], [1, RIM, 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001 },
    render: { mode: 'stretched', stretch: 12, texture: BOLT_RIM, blend: 'alpha', intensity: 1, order: -1 },
  }),
  flash('far_bolt', {
    lifetime: 0.7, size: 0.82, velocity: [-0.02, -0.3, 0],
    colorOverLifetime: g([0, L[3], 0.75], [0.2, L[2], 0.3], [0.35, L[3], 0.7], [1, L[2], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001 },
    render: { mode: 'stretched', stretch: 12, texture: BOLT, blend: 'additive', intensity: 1.4, order: -1 },
  }),
  // Splashes: rain hitting the ground. Invisible drops fall onto the ground plane; each one's death throws a tiny crown
  // of short droplet streaks that arc up and drop back, so the ground under the storm is alive.
  ...both({
    id: 'drop', anchor: 'source', loop: true, rate: 72, bursts: [], maxParticles: 120, lifetime: [1.2, 1.2], speed: 0,
    size: 0.01, shape: { type: 'sphere', radius: 3 }, space: 'world', velocity: [0, -9, 0], collision: HIT,
    colorOverLifetime: g([0, RAIN, 0], [1, RAIN, 0]),
    subEmitters: [{ trigger: 'death', emitter: 'splash' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }, 60),
  {
    id: 'splash', sub: true, anchor: 'source', loop: false, rate: 0, maxParticles: 800,
    lifetime: [0.2, 0.32], speed: [0.7, 1.5], size: [0.03, 0.04], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'cone', angle: 35, radius: 0.02 }, space: 'world', velocity: [0.3, 0.4, 0], gravity: 9,
    colorOverLifetime: g([0, '#5a6e84', 0.95], [0.6, '#4a5e74', 0.75], [1, '#4a5e74', 0]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Mid volume: the body of the driving rain, around the target.
  ...both(rain('mid', {
    rate: 740, maxParticles: 920, size: [0.028, 0.055], shape: { type: 'sphere', radius: 3.2 },
    colorOverLifetime: fadeLine(RAIN, 0.8), stretch: 0.054,
  }), 150),
];

export default defineEffect({
  id: 'weather/storm',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 9,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // Draw order: cloud flicker (-1), rain, lit rain and the bolt rim, the bolt and crackle on top (1).
  materials: {
    // Glows: softly warped, depth-faded.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 0.8, scroll: [0.03, 0.01] },
      { node: 'soft', distance: 0.6 },
    ] },
  },
  emitters,
});
