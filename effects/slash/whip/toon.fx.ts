// slash/whip, toon (fire, physical): a long thin lash. A dim coil shows by the attacker, then the lash unfurls in one S
// wave from the handle over the top, down through the middle and out to a tip low past the target, faster toward the
// tip; a hot band runs along it to the tip. The tip cracks: a six-ray flash, a small sonic ring, sparks and a puff;
// the lash then darkens and fades from the handle to the tip.
// The S is two half waves of thin crescent lenses that overlap along the path (each lens centred on the path line, so
// the halves join without a step): the first half circles the source, the second the target. The crack fires from an
// unseen carrier that flies from the target to the tip.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Puff smoke: the ramp's hue pulled toward grey (outros less saturated than the lash). */
const SMOKE: Record<string, readonly [string, string]> = {
  fire: ['#7a4436', '#4e3029'],
  physical: ['#9a8572', '#685a4e'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, s: readonly [string, string]): Record<string, Gradient> => ({
  coil_outline: bandsAt([[0, p[0], 0.7]]),
  coil: bandsAt([[0, p[1], 0.85]]),
  outline: bandsAt([[0, p[0], 1], [0.85, p[0], 0.75]]),
  body: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 1], [0.85, p[1], 0.75]]),
  core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  carrier: bandsAt([[0, p[0], 0]]),
  puffs: bandsAt([[0, s[0], 0.85], [0.35, s[1], 0.7], [0.7, s[1], 0.4]]),
  arcs_outline: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.6]]),
  arcs: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.85]]),
  rays_outline: bandsAt([[0, p[0], 1]]),
  rays: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.fire!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Half-wave radius: from = (-1, 1) and to = (1, 1) are 2 apart, so two circles of radius 1 meet at the midpoint. */
const R = 1;
const IMPACT = 0.06;
/** A crescent lens in the camera plane centred on direction `deg` from its anchor (0 = +x, 90 = up). */
const lens = (deg: number) => [90, deg, 0] as [number, number, number];
const crescent = (radius: number, width: number, arc: number) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 32 });

/** The two half waves, handle to tip. Each is ONE emitter that bursts many thin lenses at seeded random angles along
 * its circle (one draw call per band), overlapping so the union reads as one even line: half 1 circles the source over
 * the top (lens ends from 140 down to -15 degrees, a little past the joint at 0), half 2 circles the target under the
 * bottom (from 165, a little before the joint at 180, to the tip at 295). Half 2 lands one frame after half 1. */
type Half = { anchor: 'source' | 'target'; lo: number; hi: number; arc: number; w: number; n: number; t: number; end: number };
const HALVES: Half[] = [
  { anchor: 'source', lo: -15, hi: 140, arc: 50, w: 0.11, n: 40, t: 0, end: 0.3 },
  { anchor: 'target', lo: 165, hi: 295, arc: 44, w: 0.075, n: 34, t: 0.065, end: 0.38 },
];
const lash: Emitter[] = (['outline', 'body', 'core'] as const).flatMap((part) => HALVES.map((h, k): Emitter => {
  const band = part === 'outline' ? { w: h.w + 0.045, arc: h.arc - 4 } : part === 'body' ? { w: h.w, arc: h.arc } : { w: h.w * 0.4, arc: h.arc - 6 };
  const n = part === 'core' ? Math.round(h.n * 0.6) : h.n;
  const life = part === 'core' ? 0.07 : h.end - h.t + (part === 'outline' ? 0.01 : 0);
  return {
    id: `${part}_${k}`, phase: 'impact', anchor: h.anchor, aim: true, loop: false, rate: 0, speed: 0,
    bursts: [{ time: h.t, count: n }], maxParticles: n,
    lifetime: life, size: 1, rotation3d: [90, [h.lo + h.arc / 2, h.hi - h.arc / 2], 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 1]],
    // Centred on the path line: outer edge at R + w / 2, inner at R - w / 2 (the lens is widest at its middle).
    render: { mode: 'mesh', mesh: crescent(R + band.w / 2, band.w, band.arc), texture: 'disc', blend: 'alpha', intensity: 1 },
  };
}));
const CRACK = 0.085;

/** Tip of the lash, relative to the target (its anchor), and the carrier that fires the crack there. */
const TIP_DEG = 295;
const TIP: [number, number, number] = [R * Math.cos((TIP_DEG * Math.PI) / 180), R * Math.sin((TIP_DEG * Math.PI) / 180), 0];
const FLIGHT = 0.07;
/** Swing direction at the tip (the sonic arcs open toward it). */
const ARCS_DEG = 20;
const CRACK_SUBS = ['puffs', 'arcs_outline_0', 'arcs_0', 'arcs_outline_1', 'arcs_1', 'rays_outline', 'rays', 'sparks'];

const sub = (id: string, life: number | [number, number], size: number | [number, number], sol: [number, number][], render: Emitter['render'], extra: Partial<Emitter> = {}): Emitter => ({
  id, sub: true, anchor: 'target', ...once(0), lifetime: life, size, shape: { type: 'point' }, space: 'world',
  colorOverLifetime: [], sizeOverLifetime: sol, render, ...extra,
});

const emitters: Emitter[] = [
  // Wind-up: the lash drawn back in a dim coil beside the attacker.
  ...([['coil_outline', 0.12, 1.0], ['coil', 0.075, 0.98]] as const).map(([id, w, r]): Emitter => ({
    id, phase: 'anticipation', anchor: 'source', aim: true, ...once(0),
    lifetime: 0.08, size: 1, rotation3d: lens(200), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [1, 0.62]],
    render: { mode: 'mesh', mesh: crescent(r * 0.62, w, 210), texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  {
    id: 'carrier', phase: 'impact', anchor: 'target', aim: true, ...once(CRACK - FLIGHT), lifetime: FLIGHT, size: 0.01,
    shape: { type: 'point' }, space: 'world', velocity: carry(TIP, FLIGHT), colorOverLifetime: [],
    subEmitters: CRACK_SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Crack: puffs behind, then a small sonic ring, an outlined six-ray flash, sparks / embers.
  sub('puffs', [0.55, 0.75], [0.24, 0.36], [[0, 0.3], [0.2, 1], [1, 0.6]],
    { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    { maxParticles: 6, bursts: [{ time: 0.02, count: 5 }], speed: [0.3, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, velocity: [0.5, 0.25, 0] }),
  // Sonic arcs: two thin arcs ")" thrown ahead of the tip along its swing, the second a beat later and wider.
  ...[0, 1].flatMap((i) => (['arcs_outline', 'arcs'] as const).map((id) => {
    const w = id === 'arcs' ? 0.055 : 0.1;
    const r = (0.3 + 0.2 * i) + (id === 'arcs' ? 0 : 0.022);
    return sub(`${id}_${i}`, 0.16, 1, [[0, 0.6], [0.3, 1], [1, 1.35]],
      { mode: 'mesh', mesh: crescent(r, w, 110 - 15 * i), texture: 'disc', blend: 'alpha', intensity: 1 },
      { rotation3d: lens(ARCS_DEG), space: 'local', bursts: [{ time: 0.01 + 0.035 * i, count: 1 }] });
  })),
  sub('rays_outline', 0.13, 1.4, [[0, 0.6], [0.2, 1.2], [0.6, 1], [1, 0.2]], { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 }, { rotation: 15 }),
  sub('rays', 0.13, 1.2, [[0, 0.6], [0.2, 1.2], [0.6, 1], [1, 0.2]], { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 }, { rotation: 15 }),
  sub('sparks', [0.2, 0.34], [0.045, 0.065], [[0, 1], [0.7, 0.8], [1, 0]],
    { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
    { maxParticles: 12, bursts: [{ time: 0.02, count: 10 }], speed: [1.8, 3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, velocity: [0.1, 0.6, 0], gravity: 8 }),
  ...lash,
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/whip',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 30, seconds: 0.08 }], hitstop: { seconds: 0.05 } },
});
