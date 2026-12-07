// weapon_trail/spark_drag, toon: a blade dragged through the ground. Anticipation: a six-ray flash bursts on the tip
// with a scale pop and throws a fan of nested spark streaks all round that fall under gravity (frames 1-2).
// Travel: the tip rides a dipping arc from `from` to `to` (negative arc height: the blade swoops down,
// scrapes along the ground through the middle of the swing and lifts off) with a short hot scrape streak behind it
// (FXIR trail: a dark band, a hot band and a near-white core, short, so it reads as a scraping edge, not a swoosh;
// it grows in and narrows out, never pops).
// While the tip is low, hidden carriers drop off it every hundredth of a second and fire, each on its death:
// - a spark every third step: a fat teardrop (dark back under a hot core, same velocity) thrown back and up off the
//   edge, about 4-8 in the air at once, falling under heavy gravity, losing most of its life on the ground hit;
// - a glowing scrape mark: small flat discs that fall onto the ground under the blade and stay where they land as one
//   long thin streak, thin at both ends, cooling from near-white through the element's hot bands to a dark residue and
//   fading by shrinking its width, tail first;
// - a little lobed dust (outlined) kicked up and back off the scrape, rising behind and above the white-hot contact
//   glint (the brightest shape), and a few dark chips tumbling and bouncing.
// Lift-off: as the blade leaves the ground a last fan of sparks sprays out; the tip glint shrinks out before it rises.
// Dissipation: sparks fall and die first (by frame 8), the dust sinks back with the cloud, the scrape mark last. Fire and physical from their ramps. Elevated rig view so the scrape on the ground reads.
// Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral as a cool slate ramp. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  neutral: ['#1e2430', '#3c4658', '#66768e', '#a8b6ca', '#eef2f8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** `k` of the way from `a` to `b` in sRGB. */
function mix(a: string, b: string, k = 0.5): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0')).join('');
}
const ASH = '#8f8a86';

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.08 },
  { name: 'travel' as const, start: 0.08, end: 0.6 },
  { name: 'impact' as const, start: 0.6, end: 0.66 },
  { name: 'dissipation' as const, start: 0.66, end: 1.2 },
];
const DURATION = 1.2;
/** Negative: the tip dips from y = 1 to about 0.15 at mid swing. */
const SWING_DIP = -0.9;
const SWING = PHASES[1].end - PHASES[1].start;
/** Carrier burst times in travel (s): only while the tip is low (s in about 0.24..0.78). */
const CONTACT = Array.from({ length: 24 }, (_, i) => 0.12 + i * 0.012);
/** Scrape-mark drops (s in travel): a longer window than the sparks', so the streak on the ground runs well past both
 * ends of the hot contact (the drops fall straight onto the ground under the tip). */
const MARK_T = Array.from({ length: 31 }, (_, i) => 0.07 + i * 0.012);
/** Lift-off spray, near the end of the contact. */
const LIFT = [0.355, 0.37];

type Look = (p: Palette) => Gradient;
const LOOKS: Record<string, Look> = {};
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter {
  LOOKS[o.id] = look;
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'streak';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order });
const bounce = { plane: 'ground' as const, bounce: 0.4, dampen: 0.35, lifetimeLoss: 0.15 };
/** Sparks lose most of their life on the first ground hit, so none lies glowing on the ground after the drag. */
const sparkHit = { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 };
const stick = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 };

/** Hidden carrier: shed at the tip, fires `subs` on its death (two steps later, a few cm away). */
function carrier(id: string, o: Partial<Emitter>, subs: string[]): Emitter {
  return em({
    id, space: 'world', lifetime: 0.04, size: 0.01, shape: { type: 'sphere', radius: 0.04 }, speed: [0.2, 0.6],
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'), ...o,
  }, () => hidden);
}

/** Spark kinds: a fixed throw each (back against the swing, up, a little toward or away from the camera), so the dark
 * back and the hot core of one spark fly the same path. */
/** Throw scale: longer throws with gravity scaled alike, so the flight time stays and the sparks land well behind the
 * dust, trailing clearly behind the scrape. */
const THROW = 1.7;
const KINDS: [string, Vec3][] = ([
  ['a', [-3.0, 2.6, 0.6]],
  ['b', [-1.8, 3.3, -0.5]],
  ['c', [-4.0, 1.6, 0.2]],
  ['d', [-1.0, 2.9, 1.0]],
  ['e', [-3.4, 3.0, -0.9]],
] as [string, Vec3][]).map(([k, v]) => [k, v.map((c) => +(c * THROW).toFixed(3)) as Vec3]);
/** Short and heavy: every spark arcs down and is gone about 0.26 s after it is thrown (none hangs in the air). */
const SPARK_LIFE = 0.26;
/** Fat four-point stars, not hairline streaks: a dark star back under a hot star core, thrown back off the contact. */
const sparkPair = (k: string, v: Vec3): Emitter[] => [
  em({
    id: `spark_${k}_back`, sub: true, space: 'world', maxParticles: 6, lifetime: SPARK_LIFE, size: 0.4, velocity: v, gravity: 26 * THROW,
    collision: sparkHit, rotation: [0, 90], sizeOverLifetime: [[0, 1], [0.4, 0.9], [0.75, 0.5], [1, 0]], render: sprite('star', 6),
  }, (p) => bandsAt([[0, p[1], 1]])),
  em({
    id: `spark_${k}`, sub: true, space: 'world', maxParticles: 6, lifetime: SPARK_LIFE, size: 0.28, velocity: v, gravity: 26 * THROW,
    collision: sparkHit, rotation: [0, 90], sizeOverLifetime: [[0, 1], [0.4, 0.9], [0.75, 0.5], [1, 0]], render: sprite('star', 7),
  }, (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
];
const sparks = KINDS.flatMap(([k, v]) => sparkPair(k, v));

/** The opening spark burst on the tip (frames 1-2): a fan of nested streaks thrown all round, falling under gravity. */
const KICK: Vec3[] = [[-2.4, 1.2, 0], [-0.8, 2.2, 0.4], [1.0, 2.1, -0.4], [2.5, 1.1, 0.3], [-2.8, -0.6, -0.5], [2.7, -0.4, 0.6], [-1.6, 1.8, -0.9], [1.7, 1.6, 0.9]];
const kick = KICK.flatMap((v, i): Emitter[] => [
  em({
    id: `kick_${i}_back`, phase: 'anticipation', space: 'world', lifetime: 0.2, size: 0.5, velocity: v, gravity: 20,
    sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.5, 0.85], [1, 0]], render: streak(0.025, 5),
  }, (p) => bandsAt([[0, p[1], 1]])),
  em({
    id: `kick_${i}`, phase: 'anticipation', space: 'world', lifetime: 0.2, size: 0.34, velocity: v, gravity: 20,
    sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.5, 0.85], [1, 0]], render: streak(0.025, 6),
  }, (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
]);

/** First touch (frame 3): as the dipping tip nears the ground a small fan of sparks sprays off it, close to the tip
 * (short throws, heavy gravity), so the scrape starts with sparks right at the contact. */
const TOUCH: Vec3[] = [[-2.3, 3.0, 0.3], [-0.5, 3.5, -0.3], [1.4, 2.8, 0.4], [-3.2, 1.3, -0.4], [2.4, 1.6, 0]];
const touch = TOUCH.flatMap((v, i): Emitter[] => [
  em({
    id: `touch_${i}_back`, phase: 'travel', space: 'world', lifetime: 0.22, size: 0.5, velocity: v, gravity: 22, bursts: [{ time: 0.075, count: 1 }],
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.55, 0.8], [1, 0]], render: streak(0.025, 5),
  }, (p) => bandsAt([[0, p[1], 1]])),
  em({
    id: `touch_${i}`, phase: 'travel', space: 'world', lifetime: 0.22, size: 0.34, velocity: v, gravity: 22, bursts: [{ time: 0.075, count: 1 }],
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.55, 0.8], [1, 0]], render: streak(0.025, 6),
  }, (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
]);

/** Scrape mark: small flat discs dropped onto the ground along the drag path, stuck where they land, so they join into
 * one long thin streak; it cools and fades by shrinking its width (earliest drops first, so it goes tail first). Each
 * width class is a rim under a core. */
const mark = (id: string, size: number, order: number, look: Look) =>
  em({
    id, sub: true, space: 'world', maxParticles: 24, lifetime: 0.78, size, velocity: [0, -7, 0], collision: stick,
    // No pop: neighbouring drops of different ages keep near one width, so the streak edge stays clean.
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order },
  }, look);
/** Width classes of the scrape streak: [suffix, rim size, core size, drop indices into MARK_T]. Thin where the blade
 * bites in and lifts off, widest through the middle of the drag: a tapered streak. */
const MARK_W: [string, number, number, (j: number) => boolean][] = [
  ['s', 0.17, 0.1, (j) => j < 4 || j > 26],
  ['m', 0.28, 0.17, (j) => (j >= 4 && j < 9) || (j > 21 && j <= 26)],
  ['l', 0.38, 0.24, (j) => j >= 9 && j <= 21],
];

/** Dust kicked off the scrape: a rim and a body puff, nested. Small and rising fast up and back, so it sits behind and
 * above the contact and never covers the white-hot point. */
const dust = (id: string, size: number, order: number, look: Look) =>
  em({
    id, sub: true, space: 'world', maxParticles: 12, lifetime: 0.5, size, velocity: [-1.2, 1.9, -0.5], rotation: 20,
    sizeOverLifetime: [[0, 0.3], [0.14, 1], [0.32, 1.05], [0.7, 0.55], [1, 0]], render: sprite('puff', order),
  }, look);

/** The hot contact glint on the tip, re-born every frame so it rides the anchor. */
const glint = (id: string, size: number, order: number, look: Look) =>
  em({ id, phase: 'travel', lifetime: SWING, size, rotation: 45, sizeOverLifetime: [[0, 0.3], [0.12, 1], [0.74, 1], [0.9, 0.45], [1, 0]], render: sprite('star', order) }, look);

/** The scrape streak: one particle riding the tip and drawing a short ribbon (FXIR trail), pointed head, thin tail. */
const scrape = (id: string, size: number, len: number, order: number, look: Look) => {
  const life = SWING + len;
  return em({
    id, phase: 'travel', lifetime: life, size,
    trail: { lifetime: len / life, width: [[0, 0.55], [0.1, 1], [0.4, 0.8], [0.75, 0.45], [1, 0.15]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    // Grows in over the first ~0.12 s and narrows from the end of the swing to nothing: no one-frame pop.
    sizeOverLifetime: [[0, 0.15], [0.1 / life, 0.4], [0.3 / life, 1], [(SWING - 0.16) / life, 1], [(SWING - 0.04) / life, 0.25], [SWING / life, 0], [1, 0]],
    render: sprite('disc', order),
  }, look);
};

const dustIds = ['dust_rim', 'dust'];
const emitters: Emitter[] = [
  // Ground first (lowest order): the scrape mark.
  ...MARK_W.flatMap(([w, rim, core]) => [
    mark(`mark_rim_${w}`, rim, -2, (p) => bandsAt([[0, p[2], 1], [0.12, p[1], 1], [0.45, p[0], 1]])),
    mark(`mark_${w}`, core, -1, (p) => bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.35, p[2], 1], [0.6, p[1], 1]])),
  ]),
  dust('dust_rim', 0.6, 0, (p) => bandsAt([[0, mix(p[0], ASH, 0.3), 0.95], [0.5, mix(p[0], ASH, 0.3), 0.8]])),
  dust('dust', 0.49, 1, (p) => bandsAt([[0, mix(p[2], ASH, 0.4), 1], [0.2, mix(p[1], ASH, 0.55), 0.95], [0.6, mix(p[1], ASH, 0.55), 0.85]])),
  // Anticipation glint.
  em({ id: 'catch_back', phase: 'anticipation', lifetime: 0.16, size: 1.4, rotation: 15, sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.6, 0.9], [1, 0]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 } }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'catch', phase: 'anticipation', lifetime: 0.16, size: 1.1, rotation: 15, sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.6, 0.9], [1, 0]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 } }, (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
  ...kick,
  ...touch,
  // Travel: the short hot scrape streak on the edge.
  scrape('streak_back', 0.56, 0.22, 1, (p) => bandsAt([[0, p[0], 0], [0.05, p[0], 1]])),
  scrape('streak', 0.42, 0.21, 2, (p) => bandsAt([[0, p[2], 0], [0.05, p[2], 1]])),
  scrape('streak_hot', 0.26, 0.18, 3, (p) => bandsAt([[0, p[4], 0], [0.06, p[4], 1]])),
  // Contact carriers: sparks (alternating kinds), scrape mark, dust.
  // One spark every third contact step, kinds in turn: about 4-8 in the air at once.
  ...KINDS.map(([k], i) => carrier(`spray_${k}`, { phase: 'travel', maxParticles: 3, bursts: CONTACT.filter((_, j) => j % 3 === 0 && (j / 3) % KINDS.length === i).map((time) => ({ time, count: 1 })) }, [`spark_${k}_back`, `spark_${k}`])),
  ...MARK_W.map(([w, , , on]) => carrier(`scrape_seed_${w}`, { phase: 'travel', maxParticles: 4, bursts: MARK_T.filter((_, j) => on(j)).map((time) => ({ time, count: 1 })), speed: 0, shape: { type: 'point' } }, [`mark_rim_${w}`, `mark_${w}`])),
  // Dust seeds fly back along the drag (-x) and up before they fire, so every puff is born behind and above the contact.
  carrier('dust_seed', { phase: 'travel', maxParticles: 4, lifetime: 0.08, speed: 0, shape: { type: 'point' }, velocity: [-3.4, 3.6, 0], bursts: CONTACT.filter((_, j) => j % 4 === 0 && j <= 18).map((time) => ({ time, count: 1 })) }, dustIds),
  carrier('lift_seed', { phase: 'travel', maxParticles: 4, bursts: [{ time: LIFT[0]!, count: 1 }, { time: LIFT[1]!, count: 1 }], speed: [1, 2] }, sparks.map((s) => s.id)),
  ...sparks,
  // Chips: dark flecks kicked up, tumbling, bouncing.
  em({
    id: 'chips', phase: 'travel', lifetime: [0.4, 0.55], size: [0.13, 0.18], speed: [0.6, 1.4], maxParticles: 10,
    bursts: [0.14, 0.2, 0.26, 0.32].map((time) => ({ time, count: 2 })), shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [-1.2, 2.4, 0], gravity: 10, rotation: [0, 360], collision: bounce, sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]], render: sprite('star', 1),
  }, (p) => bandsAt([[0, p[0], 1]])),
  // The white-hot contact spark: the brightest shape, drawn over the dust.
  glint('glint_back', 1.0, 3, (p) => bandsAt([[0, p[0], 1]])),
  glint('glint', 0.78, 4, (p) => bandsAt([[0, p[3], 1]])),
  glint('glint_hot', 0.46, 5, (p) => bandsAt([[0, p[4], 1]])),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p)]))]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'weapon_trail/spark_drag',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_DIP },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
