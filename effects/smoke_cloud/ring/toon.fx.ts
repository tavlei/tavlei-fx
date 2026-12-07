// smoke_cloud/ring, toon (fire, neutral; basic): a smoke ring puffed out of a spot, rising and widening as it goes. A
// small outlined pop squashes in and bursts (anticipation; a flame lick on fire, a light puff on neutral), then a flat
// ring of fat lobed puffs rolls out of it: a darker shade ring under a lighter lit ring set between its lobes (two flat
// bands of toon shading), every lobe inside a dark outline shell. The ring rises and widens, holds, and its lobes shrink
// away (no alpha fade). A hot under-ring of small lobes peeks out under the smoke (orange on fire, deep slate on
// neutral) and a glow sits inside the ring's hole (embers on fire, a pale slate glint on neutral), both shrinking away
// with it, so the fire ring stays a fire ring to the end: on fire the smoke itself is warm (red-brown shade, warm
// grey-orange to cream lit). Embers (fire) / sparks (neutral) keep rising through the hole until late and shrink out. A
// small ground mark stays under the spot. Alpha-blended flat bands throughout, so it reads on dark and light
// backgrounds alike. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = {
  p: Palette; shade: readonly [string, string]; lit: readonly [string, string]; under: readonly [string, string];
  shell: string; mark: [string, number];
};
/** taxonomy/element.yaml ramps, dark to light; smoke greys (first, later), outline shell and ground mark per element. */
const RAMPS: Record<string, Look> = {
  fire: {
    p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
    shade: ['#8a4a34', '#6e3a2c'], lit: ['#d9b089', '#bf9474'], under: ['#ee5a14', '#a3200c'], shell: '#2a140e',
    mark: ['#3a0a08', 0.75],
  },
  neutral: {
    p: ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'],
    shade: ['#66748a', '#536076'], lit: ['#a7b6ca', '#8b9bb1'], under: ['#4a5d78', '#3e4f66'], shell: '#1c2330',
    mark: ['#3e4f66', 0.6],
  },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, shade, lit, under, shell, mark }: Look): Record<string, Gradient> => ({
  mark: bandsAt([[0, mark[0], mark[1]]]),
  pop_o: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  pop_core: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
  under_o: bandsAt([[0, shell, 1]]),
  under: bandsAt([[0, under[0], 1], [0.6, under[1], 1]]),
  glow_o: bandsAt([[0, p[0], 1]]),
  glow: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 1]]),
  shade_o: bandsAt([[0, shell, 1]]),
  lit_o: bandsAt([[0, shell, 1]]),
  shade: bandsAt([[0, p[2], 1], [0.08, shade[0], 1], [0.55, shade[1], 1]]),
  lit: bandsAt([[0, p[3], 1], [0.08, lit[0], 1], [0.55, lit[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1], [0.85, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const baseId = (id: string) => id.replace(/_\d+$/, '');
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, shape: { type: 'point' }, space: 'world' } as const;

/** Ring lobes: pop out over-size, settle, swell slowly while rising, then shrink to nothing. */
const LOBE: [number, number][] = [[0, 0.2], [0.08, 1.15], [0.2, 1], [0.72, 1.15], [1, 0]];
const N = 12;
const LIFE = 1.75;
/** One flat ring of lobes: a fixed path per direction (no random spread) so the shell stays with its lobe. */
const ring = (id: 'shade' | 'lit' | 'under', shell: boolean): Emitter[] => {
  const [size, vr, vy, turn] = id === 'shade' ? [0.42, 0.55, 0.7, 0] : id === 'lit' ? [0.33, 0.5, 0.8, 0.5] : [0.24, 0.5, 0.6, 0.25];
  return Array.from({ length: N }, (_, i) => {
    const a = ((i + turn) / N) * Math.PI * 2;
    const k = 1 + 0.08 * Math.sin(i * 2.3 + turn * 5);
    return {
      id: `${id}${shell ? '_o' : ''}_${i}`, phase: 'impact', anchor: 'source', ...one,
      lifetime: LIFE, size: (shell ? size * 1.2 : size) * k, rotation: (i * 73 + turn * 40) % 360,
      bursts: [{ time: 0, count: 1 }], velocity: [Math.cos(a) * vr * k, vy, Math.sin(a) * vr * k] as Vec3,
      colorOverLifetime: [], sizeOverLifetime: LOBE,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(shell ? { order: -1 } : {}) },
    } satisfies Emitter;
  });
};
const POP: [number, number][] = [[0, 0.6], [0.22, 0.4], [0.35, 1.25], [0.6, 1], [1, 0]];
/** The glow in the ring's hole: rises with the ring, swells, shrinks away a little before the lobes. */
const GLOW: [number, number][] = [[0, 0], [0.12, 1.1], [0.25, 1], [0.6, 1.05], [0.85, 0.6], [1, 0]];
const glow = (shell: boolean): Emitter => ({
  id: shell ? 'glow_o' : 'glow', phase: 'impact', anchor: 'source', ...one,
  lifetime: LIFE - 0.15, size: shell ? 0.4 : 0.32, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.75, 0],
  colorOverLifetime: [], sizeOverLifetime: GLOW,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(shell ? { order: -1 } : {}) },
});

// Draw order: order -1 holds the ground mark and every dark shell (one puff batch, mark first), then the pop shell
// (disc); order 0 the shade lobes, the lit lobes over them, the pop and the sparks on top.
const emitters: Emitter[] = [
  {
    // Ground mark under the spot (scorch on fire, a dust mark on neutral), shrinking away late.
    id: 'mark', phase: 'impact', anchor: 'source', ...one,
    lifetime: 1.6, size: 0.6, rotation: 30, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.001, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.25, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  glow(true),
  ...ring('under', true),
  ...ring('shade', true),
  ...ring('lit', true),
  {
    id: 'pop_o', phase: 'anticipation', anchor: 'source', ...one,
    lifetime: 0.4, size: 0.95, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.9, 0],
    colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  glow(false),
  ...ring('under', false),
  ...ring('shade', false),
  ...ring('lit', false),
  {
    // The pop: squashes in, bursts past full size and shrinks away inside the new ring; the brightest value.
    id: 'pop', phase: 'anticipation', anchor: 'source', ...one,
    lifetime: 0.4, size: 0.78, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.9, 0],
    colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The pop's cream core.
    id: 'pop_core', phase: 'anticipation', anchor: 'source', ...one,
    lifetime: 0.4, size: 0.42, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.9, 0],
    colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Embers (fire) / sparks (neutral): a few small hard flecks rising through the ring's hole, shrinking out.
    id: 'sparks', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.9, 1.15], speed: [0.15, 0.35], size: [0.07, 0.09],
    bursts: [{ time: 0.02, count: 5 }, { time: 0.3, count: 4 }, { time: 0.5, count: 3 }],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [0, 1.0, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.75, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/ring',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.3 },
    { name: 'linger', start: 0.3, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  rigView: 'elevated',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id] ?? g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? BASE[baseId(e.id)]! })),
});
