import type { Emitter, Curve, Gradient, PhaseName } from './fxir';
import { gradient, solid, part, paint, flat } from './layers';

/** Stepped cel fill with up to four bands, using the eight-key engine limit. */
export function bands(...stops: [number, string, number?][]): Gradient {
  if (stops.length < 1 || stops.length > 4 || stops[0]![0] !== 0)
    throw Error('Expected one to four cel stops starting at 0');
  return stops.flatMap(([t, color, a = 1], i) => [
    { t, color, a },
    { t: stops[i + 1]?.[0] ?? 1, color, a },
  ]);
}
export const pop: Curve = [
  [0, 0.09],
  [0.11, 1.12],
  [0.24, 1],
  [0.71, 0.96],
  [1, 0.02],
];
export const bloom: Curve = [
  [0, 0.06],
  [0.36, 1.08],
  [0.55, 1],
  [0.84, 0.91],
  [1, 0.13],
];
export const implode: Curve = [
  [0, 1],
  [0.55, 0.89],
  [0.84, 0.59],
  [1, 0],
];
export const glint: Curve = [
  [0, 0.01],
  [0.25, 1.03],
  [0.67, 0.45],
  [1, 0.01],
];
export const out: Curve = [
  [0, 0.28],
  [0.28, 0.89],
  [0.71, 1.05],
  [1, 1.13],
];
export const white = solid('#ffffff');
export const ink = (c: string) => gradient([0, c, 1], [0.78, c, 1], [1, c, 0]);
type Cel = Omit<Parameters<typeof part>[0], 'render' | 'color' | 'textureSheet'> & {
  map: string;
  color?: Gradient;
  order?: number;
  ground?: boolean;
  frames?: 1 | 12 | 16 | 24 | 32;
  cycles?: number;
  intensity?: number;
};
/** Each atlas has square cells with transparent margins. A still has no textureSheet. */
export function cel(input: Cel): Emitter {
  const {
    map,
    frames = 16,
    color = white,
    order = 0,
    ground = false,
    cycles = 1,
    intensity = 1,
    ...settings
  } = input;
  const render = (ground ? flat : paint)({ file: 'textures/toon/' + map + '.png' }, order, intensity);
  const cols = frames === 24 ? 6 : frames === 32 ? 8 : 4;
  return part({
    ...settings,
    render,
    color,
    ...(frames === 1 ? {} : { textureSheet: { cols, rows: frames / cols, mode: 'lifetime', cycles } }),
  });
}
export function flash(
  id: string,
  phase: PhaseName,
  size: number,
  life: number,
  color: string,
  order = 3,
): Emitter {
  return part({
    id,
    phase,
    lifetime: life,
    size,
    sizeOverLifetime: glint,
    color: solid(color),
    render: paint('flash', order),
  });
}
