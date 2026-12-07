// celebration/streamers, toon (neutral; damage tier): two party poppers go off on either side and throw paper
// streamers up and inward. Anticipation: a cream bulb swells at each popper mouth. Pop: a gold four-point flash over a
// dark amber backing star at each mouth and a few gold spark streaks. From each mouth two long paper streamers (trail
// ribbons, tapered, a hard step darkening their tail half) arc up, turn over and fall for the whole effect, swaying on
// noise, and three bold launch streaks (a darker outline band under the face band) shoot up; while each streak slows
// and thins, small paper curls open at its tip one after another (a 270 degree curl popping past its size, then
// holding its size), so the launch hands over to the curls without a cut. Curls and streamers fall under gravity and
// fade and shrink over the last frames. Yellow is the warm accent and the brightest paper; cyan and magenta sit one
// band lower so the three hues do not compete. Sides come from unseen carriers (one level of sub emitters). Curls are
// one mesh each (each mesh emitter is its own draw call), so they carry no outline band. Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { carried, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Paper hues: [face, back band]. Yellow is the brightest; cyan and magenta one band lower. */
const HUES = {
  cyan: ['#22a3d6', '#0f4a78'],
  magenta: ['#d93a9e', '#6a1452'],
  yellow: ['#ffc21a', '#9a5c0c'],
} as const;
type Hue = keyof typeof HUES;
/** Warm pop accents (flash, sparks, bulb): dark to light. */
const GOLD = ['#7a3a0a', '#e08a1a', '#ffc93a', '#fff0b8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, GOLD[3], 0]]);

/** The pop (after the bulb anticipation) and the end. */
const POP = 0.12;
const END = 2.4;
/** Carrier life (s): an unseen particle that flies to a point and fires its sub emitters there on death. */
const SEED = 0.05;
/** Popper mouths sit SIDE m left and right of the source. */
const SIDE = 0.95;
/** Ribbon throw: gravity on the rising ribbons. */
const THROW_G = 7;

type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number) =>
  ({ mode, ...(stretch ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1 });
/** One inner cell of a 4 x 4 sheet over `disc`: a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) =>
  ({ mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const });

/** An unseen carrier: flies `to` from the source in SEED s and fires `subs` there, `time` s into `phase`. */
const carrier = (id: string, phase: string, time: number, to: V3, subs: string[]): Emitter => em({
  id, phase, lifetime: SEED, size: 0.001, bursts: [{ time, count: 1 }], velocity: carry(to, SEED),
  colorOverLifetime: HIDDEN, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
});

// ---- the ribbons ----
/** One ribbon thrown from a mouth: fixed launch velocity and life; its tip is where its curls open. */
type Ribbon = { hue: Hue; vx: number; vy: number; life: number; curls: number };
/** Per side, mirrored: inward is +vx on the left. */
const RIBBONS: Ribbon[] = [
  { hue: 'cyan', vx: 0.55, vy: 6.1, life: 0.42, curls: 2 },
  { hue: 'magenta', vx: 1.45, vy: 5.5, life: 0.5, curls: 2 },
  { hue: 'yellow', vx: -0.25, vy: 5.9, life: 0.58, curls: 1 },
];
/** Ribbon size over life: pops wide, holds, thins away as the curls take over at the tip. */
const RIBBON_SIZE: Curve = [[0, 0.6], [0.1, 1.15], [0.25, 1], [0.8, 1], [0.92, 0.55], [1, 0.2]];
/** A ribbon is a tapered stretched streak (length follows its speed, so it is long at the launch and shortens as it
 * slows); the outline band is the same particle drawn wider, so it rims the face on every side and trails a little. */
const ribbon = (id: string, r: Ribbon, side: number, colour: string, size: number): Emitter => em({
  id, sub: true, lifetime: r.life + 0.06, size, velocity: [-side * r.vx, r.vy, 0], gravity: THROW_G,
  colorOverLifetime: bandsAt([[0, colour, 1], [0.86, colour, 0.75]]),
  sizeOverLifetime: RIBBON_SIZE,
  render: sprite('streak', 'stretched', 0.12),
});

// ---- the curls ----
/** A curled paper ribbon: 270 degrees of a small circle. */
const CURL_R = 0.15;
const CURL_W = 0.05;
const CURL = { procedural: 'crescent' as const, radius: CURL_R, width: CURL_W, arc: 270, segments: 24 };
/** Twist over a curl's life: pops open past its size, snaps thin and back four times at its own pace (paper spinning
 * edge-on), then shrinks away over the last frames. */
function twist(_phase: number): Curve {
  // Monotonic: pop past size on birth, settle, hold, then shrink only in the outro.
  return [[0, 0.25], [0.06, 1.15], [0.12, 1], [0.8, 1], [0.9, 0.7], [1, 0.35]];
}
/** Fixed pseudo-random in [0, 1) (art spread, not physics): the same curls on every build. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, t: number) => +(a + (b - a) * t).toFixed(3);
const fade = (col: string) => bandsAt([[0, col, 1], [0.66, col, 0.75], [0.78, col, 0.5], [0.9, col, 0.25]]);

type Built = { pop: Emitter[]; inks: Emitter[]; faces: Emitter[]; curls: Emitter[]; streamers: Emitter[] };
/** Long paper streamers: trail ribbons thrown up from the mouth that arc over and fall the whole effect, swaying on
 * noise. Width is constant per particle (no size curve); a hard step along the ribbon darkens its tail half (two
 * bands); they fade out over the last frames. */
const STREAMER_W: Curve = [[0, 1], [0.5, 0.85], [1, 0.2]];
const TWO_BAND: Gradient = [
  { t: 0, color: '#ffffff', a: 1 }, { t: 0.5, color: '#ffffff', a: 1 },
  { t: 0.5, color: '#8a8a96', a: 1 }, { t: 1, color: '#8a8a96', a: 1 },
];
const streamer = (id: string, hue: Hue, sgn: number, vx: number, vy: number): Emitter => em({
  id, sub: true, lifetime: [2.1, 2.2], size: 0.11, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, speed: 0, velocity: [-sgn * vx, vy, 0], gravity: 3.1,
  noise: { strength: 0.3, frequency: 1.4, scrollSpeed: 0.8, octaves: 1 },
  colorOverLifetime: bandsAt([[0, HUES[hue][0], 0], [0.03, HUES[hue][0], 1], [0.78, HUES[hue][0], 0.7], [0.88, HUES[hue][0], 0.4]]),
  trail: { lifetime: 0.32, width: STREAMER_W, colorOverTrail: TWO_BAND, minVertexDistance: 0 },
  render: sprite('disc'),
});
function side(s: 'l' | 'r', x: number, si: number): Built {
  const out: Built = { pop: [], inks: [], faces: [], curls: [], streamers: [] };
  out.streamers.push(streamer(`streamer_${s}_a`, si ? 'magenta' : 'cyan', Math.sign(x), 0.75, 3.6), streamer(`streamer_${s}_b`, si ? 'cyan' : 'magenta', Math.sign(x), -0.35, 3.3));
  const sgn = Math.sign(x);
  const mouth: V3 = [x, 0, 0];
  const tails: string[] = [];
  let n = 0;
  RIBBONS.forEach((r, ri) => {
    const [face, back] = HUES[r.hue];
    const id = `ribbon_${s}${ri}`;
    out.inks.push(ribbon(`${id}_ink`, r, sgn, back, 0.3));
    out.faces.push(ribbon(id, r, sgn, face, 0.19));
    tails.push(`${id}_ink`, id);
    // The ribbon's tip where it ends; its curls open there one after another, each a little apart.
        for (let j = 0; j < r.curls; j++, n++) {
      const i = si * 10 + n;
      const cid = `curl_${s}${ri}${j}`;
      const born = +(r.life - 0.18 + j * 0.08).toFixed(3);
      const d = carried([-sgn * r.vx, r.vy, 0], born, THROW_G);
      const at: V3 = [mouth[0] + d[0] + lerp(-0.16, 0.16, rnd(i, 1)), d[1] + lerp(-0.1, 0.12, rnd(i, 2)), lerp(-0.2, 0.2, rnd(i, 3))];
      const fall = {
        sub: true, lifetime: +(END - POP - born - 0.03).toFixed(3), size: 1, rotation3d: [lerp(70, 110, rnd(i, 4)),
          lerp(-35, 35, rnd(i, 5)) + (rnd(i, 6) < 0.5 ? 0 : 180), lerp(0, 360, rnd(i, 7))] as V3,
        textureSheet: FLAT, velocity: [-sgn * lerp(-0.45, 0.45, rnd(i, 8)), lerp(0.3, 0.7, rnd(i, 9)), lerp(-0.2, 0.2, rnd(i, 12))] as V3,
        gravity: lerp(1.15, 1.6, rnd(i, 10)), sizeOverLifetime: twist(lerp(0, 0.06, rnd(i, 11))),
      };
      out.curls.push(
        carrier(`${cid}_seed`, 'impact', born - SEED, at, [cid]),
        em({ id: cid, ...fall, colorOverLifetime: fade(face), render: meshRender(CURL) }),
      );
    }
  });
  const inward = -sgn;
  out.pop.push(
    carrier(`bulb_seed_${s}`, 'anticipation', 0, mouth, [`bulb_${s}`]),
    carrier(`pop_seed_${s}`, 'anticipation', POP - SEED, mouth, [`flash_back_${s}`, `streamer_${s}_a`, `streamer_${s}_b`, ...tails, `sparks_${s}`, `flash_${s}`]),
    em({
      id: `bulb_${s}`, sub: true, lifetime: POP - SEED + 0.05, size: 0.3,
      colorOverLifetime: bandsAt([[0, GOLD[1], 1], [0.5, GOLD[2], 1], [0.78, GOLD[3], 1]]),
      sizeOverLifetime: [[0, 0.35], [0.6, 0.8], [0.8, 1.2], [1, 0.3]],
      render: sprite('disc'),
    }),
    em({
      id: `flash_back_${s}`, sub: true, lifetime: 0.26, size: 0.78, rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, GOLD[0], 1], [0.55, GOLD[0], 0.55]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.7], [1, 0.15]],
      render: sprite('star'),
    }),
    em({
      id: `sparks_${s}`, sub: true, lifetime: [0.22, 0.3], size: [0.07, 0.09], maxParticles: 9, bursts: [{ time: 0, count: 7 }],
      shape: { type: 'sphere', radius: 0.04 }, speed: [0.8, 1.8], velocity: [inward * 1.2, 5.5, 0], gravity: 5,
      colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.5, GOLD[2], 1], [0.8, GOLD[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
      render: sprite('streak', 'stretched', 0.05),
    }),
    em({
      id: `flash_${s}`, sub: true, lifetime: 0.26, size: 0.56, rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.45, GOLD[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.7], [1, 0.15]],
      render: sprite('star'),
    }),
  );
  return out;
}

const L = side('l', -SIDE, 0);
const R = side('r', SIDE, 1);
const pick = (pre: string) => [...L.pop, ...R.pop].filter((e) => e.id.startsWith(pre));
// Draw order is emitter order (one order): carriers, bulbs, backing stars, streamers, launch streak outlines then
// faces, curls, sparks, flashes on top.
const emitters: Emitter[] = [
  ...pick('bulb_seed'), ...pick('pop_seed'), ...pick('bulb_l'), ...pick('bulb_r'), ...pick('flash_back'),
  ...L.streamers, ...R.streamers,
  ...L.inks, ...R.inks, ...L.faces, ...R.faces,
  ...L.curls, ...R.curls,
  ...pick('sparks_'), ...pick('flash_l'), ...pick('flash_r'),
];

export default defineEffect({
  id: 'celebration/streamers',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP },
    { name: 'impact', start: POP, end: POP + 0.75 },
    { name: 'linger', start: POP + 0.75, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
