// Authoring helpers. Output is ordinary FXIR data with no runtime dependency on this module.
import { carry, capsule } from './bands';
import type { Emitter, Gradient, PhaseName, Phase, Vec3, TextureRef, Range, Fxir } from './fxir';

export type Render = Emitter['render'];
export const sphere = (radius: number) => ({ type: 'sphere', radius }) as const;
export const circle = (radius: number) => ({ type: 'circle', radius }) as const;
export const sprite = (name: string): TextureRef => ({ file: 'textures/procedural/' + name + '.png' });
export const clip = (name: string): TextureRef => ({ file: 'textures/flipbooks/k6lite/' + name + '.png' });
export const sheet = { cols: 8, rows: 8, mode: 'lifetime' } as const;
export const chips: Emitter['textureSheet'] = {
  cols: 4,
  rows: 4,
  mode: 'fps',
  fps: 0.001,
  startFrame: [0, 15.99],
};
export const bounce = { plane: 'ground', bounce: 0.32, dampen: 0.52, lifetimeLoss: 0.28 } as const;
export const drift = (strength: number, frequency = 1.45): NonNullable<Emitter['noise']> => ({
  strength,
  frequency,
  scrollSpeed: 0.68,
  octaves: 2,
});
export const gradient = (...keys: [number, string, number][]): Gradient =>
  keys.map(([t, color, a]) => ({ t, color, a }));
export const fade = (hot: string, cool = hot, opacity = 1): Gradient =>
  gradient([0, hot, opacity], [0.16, hot, opacity], [0.65, cool, opacity * 0.8], [1, cool, 0]);
export const swell = (hot: string, cool = hot, opacity = 1): Gradient =>
  gradient([0, hot, 0], [0.18, hot, opacity], [0.62, cool, opacity * 0.85], [1, cool, 0]);
export const solid = (color: string, a = 1): Gradient => gradient([0, color, a], [1, color, a]);
export const paint = (texture: TextureRef, order = 0, intensity = 1): Render => ({
  mode: 'billboard',
  texture,
  order,
  intensity,
  blend: 'alpha',
});
export const glow = (intensity = 1, order = 2, texture: TextureRef = 'soft_circle'): Render => ({
  ...paint(texture, order, intensity),
  blend: 'additive',
});
export const streak = (
  stretch: number,
  order = 1,
  intensity = 1,
  texture: TextureRef = 'soft_circle',
): Render => ({ ...paint(texture, order, intensity), mode: 'stretched', stretch });
export const flat = (texture: TextureRef, order = -1, intensity = 1): Render => ({
  ...paint(texture, order, intensity),
  mode: 'horizontal',
});
export const taper = (
  bottom: number,
  top: number,
  height: number,
  texture: TextureRef = 'disc',
  order = 0,
  segments = 12,
): Render => ({
  ...paint(texture, order),
  mode: 'mesh',
  mesh: { procedural: 'cone', radiusBottom: bottom, radiusTop: top, height, segments },
  cull: 'none',
});
export function phases(...ends: [PhaseName, number][]): Phase[] {
  let cursor = 0;
  return ends.map(([name, end]) => {
    const start = name === 'proc' ? 0 : cursor;
    if (name !== 'proc') cursor = end;
    return { name, start, end };
  });
}
type Part = Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> &
  Partial<Omit<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime' | 'phase' | 'sub'>> & {
    phase: PhaseName;
    color: Gradient;
    count?: number;
    time?: number;
  };
const hi = (v: Range) => (typeof v === 'number' ? v : v[1]);
/** A one-shot unless the explicitly named phase is loop. Times are phase-relative. */
export function part(input: Part): Emitter {
  const { color, count = 1, time = 0, ...p } = input;
  const bursts = p.bursts ?? (count > 0 ? [{ count, time }] : []);
  const peak = bursts.reduce((n, b) => n + b.count, 0) + Math.ceil((p.rate ?? 0) * hi(p.lifetime));
  return {
    anchor:
      p.phase === 'loop' || p.phase === 'anticipation' || p.phase === 'release'
        ? 'source'
        : p.phase === 'travel'
          ? 'projectile'
          : 'target',
    space: 'world',
    loop: p.phase === 'loop',
    speed: 0,
    shape: { type: 'point' },
    rate: 0,
    bursts,
    maxParticles: Math.max(4, peak + 2),
    colorOverLifetime: color,
    ...p,
  };
}
/** Place a burst with a three-frame invisible carrier. Children fire 50ms after the carrier starts. */
export function at(offset: Vec3, child: Emitter, time = 0): Emitter[] {
  if (
    !child.phase ||
    child.sub ||
    child.subEmitters?.length ||
    child.rate !== 0 ||
    child.bursts.length !== 1 ||
    child.bursts[0]!.time !== 0
  )
    throw Error('at requires a single immediate burst: ' + child.id);
  const { phase, ...payload } = child;
  return [
    part({
      id: child.id + '_place',
      phase,
      anchor: child.anchor,
      aim: child.aim,
      loop: child.loop,
      lifetime: 0.05,
      time,
      velocity: carry(offset, 0.05),
      size: 0.001,
      color: solid('#000000', 0),
      render: paint('soft_circle'),
      subEmitters: [{ trigger: 'death', emitter: child.id }],
    }),
    { ...payload, sub: true, loop: false },
  ];
}
export function stroke(
  id: string,
  phase: PhaseName,
  from: Vec3,
  to: Vec3,
  width: number,
  life: number,
  color: Gradient,
  options: {
    time?: number;
    anchor?: Emitter['anchor'];
    aim?: boolean;
    order?: number;
    texture?: TextureRef;
    intensity?: number;
  } = {},
): Emitter[] {
  const { head, velocity, stretch } = capsule(from, to, width, { drift: 0.016 });
  return at(
    head,
    part({
      id,
      phase,
      anchor: options.anchor ?? 'target',
      aim: options.aim ?? false,
      lifetime: life,
      size: width,
      velocity,
      color,
      render: streak(stretch, options.order, options.intensity, options.texture),
    }),
    options.time,
  );
}
// Avoid platform-specific last bits in serialized trigonometric coordinates.
export const stable = (n: number) => Number(n.toFixed(7));
export const radial = (angle: number, radius: number, y = 0): Vec3 => [
  stable(radius * Math.cos(angle)),
  stable(y),
  stable(radius * Math.sin(angle)),
];
export const tau = 2 * Math.PI;
export const ring = (n: number, make: (angle: number, index: number) => Emitter[], turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => make(tau * (i / n + turn), i)).flat();
export function colors(base: string, swaps: Record<string, Record<string, Gradient>> = {}): Fxir['elements'] {
  return Object.fromEntries([
    [base, { gradients: {} }],
    ...Object.entries(swaps).map(([name, gradients]) => [name, { gradients }]),
  ]);
}
