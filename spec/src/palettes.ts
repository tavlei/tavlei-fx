import type { Gradient } from './fxir';
import type { MaterialStack } from './material';
import { linearToSrgb, srgbToLinear } from './semantics/render';
import type { Taxonomy } from './taxonomy';

/** 5 sRGB stops, dark to hot (taxonomy/element.yaml). */
export type ElementRamp = { ramp: string[]; rampRealistic?: string[] };

const HEX = /^#[0-9a-fA-F]{6}$/;

function stops(v: unknown, where: string): string[] {
  if (!Array.isArray(v) || v.length !== 5 || !v.every((s) => typeof s === 'string' && HEX.test(s)))
    throw new Error(`${where}: expected 5 "#rrggbb" stops`);
  return v as string[];
}

export function loadPalettes(tax: Taxonomy): Record<string, ElementRamp> {
  const out: Record<string, ElementRamp> = {};
  for (const [id, raw] of [...(tax.axes.element?.values ?? [])].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const e = raw as { ramp?: unknown; ramp_realistic?: unknown };
    const r: ElementRamp = { ramp: stops(e.ramp, `element ${id}.ramp`) };
    if (e.ramp_realistic !== undefined) r.rampRealistic = stops(e.ramp_realistic, `element ${id}.ramp_realistic`);
    out[id] = r;
  }
  return out;
}

export function rampFor(p: Record<string, ElementRamp>, element: string, style: string): string[] {
  const e = p[element];
  if (!e) throw new Error(`no palette for element "${element}"`);
  return style === 'realistic' && e.rampRealistic ? e.rampRealistic : e.ramp;
}

const toLin = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number];
const lum = (c: [number, number, number]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const toHex = (c: number[]) =>
  '#' + c.map((x) => Math.round(Math.min(1, Math.max(0, linearToSrgb(x))) * 255).toString(16).padStart(2, '0')).join('');

/**
 * Recolours a gradient onto a 5-stop ramp (tint fallback) keeping each key's value. Every key keeps its linear luminance
 * L; the colour is the point of luminance L on the ramp extended with black below and white above (linear-light
 * segments, so luminance is linear along each one): hue and saturation come from the ramp at that value. Bands, value
 * order (core > glow > smoke) and hard stops stay as authored. Alpha and `t` are unchanged.
 */
export function tintGradient(g: Gradient, ramp: string[]): Gradient {
  const stops = [[0, 0, 0] as [number, number, number], ...ramp.map(toLin), [1, 1, 1] as [number, number, number]]
    .map((c) => ({ c, l: lum(c) }))
    .sort((a, b) => a.l - b.l);
  return g.map((k) => {
    const l = lum(toLin(k.color));
    let j = 0;
    while (j < stops.length - 2 && l > stops[j + 1]!.l) j++;
    const a = stops[j]!;
    const b = stops[j + 1]!;
    const f = b.l - a.l < 1e-9 ? 1 : Math.min(1, Math.max(0, (l - a.l) / (b.l - a.l)));
    return { ...k, color: toHex([0, 1, 2].map((c) => a.c[c]! + (b.c[c]! - a.c[c]!) * f)) };
  });
}

/**
 * Tint fallback for material stacks: every `ramp` node with an authored gradient is recoloured onto the element's ramp
 * with `tintGradient` (the same rule as the emitter gradients, so hard bands stay hard); `'element'` gradients already
 * follow the element and stay as they are. Used when the element is not one the effect defines.
 */
export function tintMaterials<M extends Record<string, MaterialStack> | undefined>(materials: M, ramp: string[]): M {
  if (!materials) return materials;
  return Object.fromEntries(
    Object.entries(materials).map(([k, s]) => [
      k,
      { nodes: s.nodes.map((n) => (n.node === 'ramp' && n.gradient !== 'element' ? { ...n, gradient: tintGradient(n.gradient, ramp) } : n)) },
    ]),
  ) as M;
}

/**
 * Whether the tint fallback recolours an emitter's gradient. Not when the emitter's material has a `ramp` node with
 * input `luma` and gradient `'element'`: its gradient colours are value steps that pick ramp stops (stop k = a grey of
 * linear luma k/4), so they already follow any element and recolouring them would pick the wrong stops.
 */
export function tintsEmitterGradient(materials: Record<string, MaterialStack> | undefined, material: string | undefined): boolean {
  const stack = material === undefined ? undefined : materials?.[material];
  return !stack?.nodes.some((n) => n.node === 'ramp' && n.input === 'luma' && n.gradient === 'element');
}
