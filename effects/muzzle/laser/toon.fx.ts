// muzzle/laser, toon: the firing flash of a laser at the barrel (basic intensity), pointing at `to`. No smoke; very
// short. Frame 1: a small bright bead at the muzzle. Peak (frames 2-3): the bead pops into a clean banded disc (dark
// outline, body, pale band, near-white heart) with a four-point lens glint over it and a long thin glint line across
// the barrel; a short banded beam stub shoots forward out of the disc (the hand-over to the projectile). Falloff: the
// heart goes first, the glint next, then the disc shrinks away; a thin outlined ring is thrown forward and a few small
// sparks spit out and step down in value. Fire: embers; lightning: crackle stars. Basic tier: small, a little muted.
// Light-background read: every shape is alpha with the ramp's dark stop as its outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c, i) => (i === 4 ? c : mute(c, 0.18))) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  lightning: muted(['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff']),
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

/** Emitters are aimed (local +X points at `to`, so "forward" is +X). */
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', aim: true, space: 'local', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, colorOverLifetime: [], phase: 'impact', ...o,
});

/** Disc pop: a bead at birth, past full size at the peak, then shrinking away. */
const DISC_POP: [number, number][] = [[0, 0.3], [0.25, 1.15], [0.45, 1], [0.7, 0.6], [1, 0]];
/** The heart pops with the disc but shrinks out early (still the brightest value while it lasts). */
const HEART_POP: [number, number][] = [[0, 0.3], [0.4, 1.15], [0.7, 0.8], [1, 0]];
/** Disc bands, back to front: [id, size, life]. The heart dies first, the outline and body last. */
const DISC: [string, number, number][] = [['disc_o', 1.1, 0.2], ['disc', 0.95, 0.2], ['disc_band', 0.62, 0.2], ['heart', 0.42, 0.13]];
/** Beam stub bands: a streak turned round, round end in the disc, point leading forward. */
/** Beam bands [id, width]: a hard-banded rod (a stretched disc drifting back along -X, so it reaches forward from the
 * muzzle with a round tip). Same stroke for every band (`stretch` = BEAM_LEN / drift, the capsule rule with
 * reach = width / 2), so each wider band shows on every side. */
const STUB: [string, number][] = [['stub_o', 0.36], ['stub', 0.28], ['stub_c', 0.14]];
const BEAM_LEN = 2.2;
const STUB_DRIFT = 0.1;
/** Glint line across the barrel: two thin rays out of the disc, up and down. */
const LINE: [number, number][] = [[90, 0.95], [-90, 0.95]];
const LINE_V = 3;
const LINE_W = { o: 0.2, c: 0.11 } as const;

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const out = bandsAt([[0, p[0], 1]]);
  return {
    glow: [{ t: 0, color: p[2], a: 0.08 }, { t: 1, color: p[1], a: 0 }],
    ring_o: bandsAt([[0, p[0], 1]]),
    ring: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    embers: only(el, ['fire'], bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.7, p[1], 1]])),
    crackle: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.4, p[2], 1], [0.65, p[1], 1]])),
    line0o: out, line1o: out,
    line0c: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), line1c: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    stub_o: out,
    stub: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    stub_c: bandsAt([[0, p[4], 1]]),
    disc_o: bandsAt([[0, p[0], 1]]),
    disc: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    disc_band: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    heart: bandsAt([[0, '#ffffff', 1], [0.45, p[4], 1]]),
    glint_o: out,
    glint: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
};

// Draw order: glow; order 1 the forward ring; order 2 sparks; order 3 the glint line; order 4 the beam stub; order 5
// the disc; order 6 the four-point glint on top.
const emitters: Emitter[] = [
  em({
    id: 'glow', lifetime: 0.14, size: 0.9, aim: false, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // A thin outlined ring thrown forward along the firing line (a ring on the barrel axis, seen as an ellipse).
  ...(['ring_o', 'ring'] as const).map((id) => em({
    id, lifetime: 0.12, size: 0.42, bursts: [{ time: 0.045, count: 1 }], velocity: [4.5, 0, 0], rotation3d: [0, 25, 90],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.3]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: id === 'ring_o' ? 0.7 : 0.8, outer: 1, segments: 40 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  })),
  // Sparks: fire spits small embers, lightning small crackle stars; both step down to the outline colour.
  em({
    id: 'embers', maxParticles: 6, lifetime: [0.22, 0.32], size: [0.06, 0.08], speed: [1.2, 2],
    bursts: [{ time: 0.04, count: 5 }], shape: { type: 'cone', angle: 55, radius: 0.08 }, velocity: [2, 0, 0], gravity: 4,
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  em({
    id: 'crackle', maxParticles: 6, lifetime: [0.22, 0.32], size: [0.12, 0.15], speed: [1.2, 2], rotation: [0, 360],
    bursts: [{ time: 0.04, count: 5 }], shape: { type: 'cone', angle: 60, radius: 0.08 }, velocity: [2, 0, 0],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Glint line: two thin rays snap out of the disc across the barrel, outlined, gone in three frames.
  ...LINE.flatMap(([deg, len], i) => (['o', 'c'] as const).map((band) => {
    const a = (deg * Math.PI) / 180;
    return em({
      id: `line${i}${band}`, lifetime: 0.08, size: LINE_W[band], bursts: [{ time: 0.025, count: 1 }],
      velocity: [Math.cos(a) * LINE_V, Math.sin(a) * LINE_V, 0], sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.3]],
      render: { mode: 'stretched', stretch: +((len - LINE_W[band]) / LINE_V).toFixed(4), texture: 'star', blend: 'alpha',
        intensity: 1, order: 3 },
    });
  })),
  // Beam: a long hard-banded rod out of the disc, held ~4 frames, then it thins out (the hand-over to the projectile).
  ...STUB.map(([id, size]) => em({
    id, lifetime: 0.17, size, bursts: [{ time: 0.025, count: 1 }], velocity: [-STUB_DRIFT, 0, 0],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.65, 1], [1, 0]],
    render: { mode: 'stretched', stretch: +(BEAM_LEN / STUB_DRIFT).toFixed(4), texture: 'disc', blend: 'alpha',
      intensity: 1, order: 4 },
  })),
  // Disc: a bead on frame 1, a clean banded disc at the peak, then it shrinks out at full opacity; its bands step down
  // in value after the peak so the beam stays the brightest shape.
  ...DISC.map(([id, size, life]) => em({
    id, lifetime: life, size, aim: false, sizeOverLifetime: id === 'heart' ? HEART_POP : DISC_POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  })),
  // Four-point lens glint over the disc, outlined, pops and is gone by frame 4.
  ...([['glint_o', 0.95], ['glint', 0.78]] as const).map(([id, size]) => em({
    id, lifetime: 0.09, size, aim: false, rotation: 0, bursts: [{ time: 0.02, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.12], [1, 0.25]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  })),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'muzzle/laser',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.42,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.42 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
