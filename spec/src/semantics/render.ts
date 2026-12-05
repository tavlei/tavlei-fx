// Render semantics of an emitter's `render` block. Mirrored in runtimes/unity/Runtime/Core/RenderSemantics.cs and
// checked by both through spec/test-vectors/semantics.json.

/**
 * Stretched billboard (`render.mode: 'stretched'`): the quad is `size` wide across the velocity and
 * `size + speed * stretch` long along it (metres; `stretch` is in seconds), with its head at the particle and its tail
 * behind it. At rest it is a round billboard; `stretch` adds the distance the particle covers in `stretch` seconds.
 * Speed is the particle's current speed, gravity and the emitter's `velocity` drift included (the sprite stretches
 * along its drift; Unity's velocityOverLifetime does the same). With no velocity at all the axis is undefined and the
 * sprite is a round billboard (view-space +x is the nominal axis).
 */
export function stretchedLength(size: number, speed: number, stretch: number): number {
  return size + speed * stretch;
}

/**
 * Side of the quad a `billboard` or `horizontal` sprite draws, in metres: `size` (a horizontal sprite lies flat on
 * the ground, facing up, and is as wide as a billboard of the same size). three.quarks draws both this way. Unity's
 * HorizontalBillboard quad is narrower (runtimes/unity RenderSemantics.UnityStartSizeScale makes up for it).
 */
export function quadSide(mode: 'billboard' | 'horizontal', size: number): number {
  if (mode !== 'billboard' && mode !== 'horizontal') throw new Error(`quadSide: unknown mode ${mode as string}`);
  return size;
}

const hexBytes = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** sRGB transfer (IEC 61966-2-1), channel 0..1. */
export const srgbToLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const linearToSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

/**
 * Colour semantics. Gradient colours are sRGB hex; `intensity` multiplies the linear colour; `a` (gradient alpha times
 * texture alpha) is coverage. Blending happens in linear light and the result is shown sRGB-encoded:
 * additive `dst + src * a`, alpha `dst * (1 - a) + src * a`, clamped to 0..1. Returns the displayed sRGB bytes of one
 * fragment of colour `src` drawn over `dst`.
 */
export function blendPixel(
  blend: 'additive' | 'alpha',
  dst: string,
  src: string,
  intensity: number,
  alpha: number,
): [number, number, number] {
  const s = hexBytes(src);
  return hexBytes(dst).map((d, i) => {
    const sl = srgbToLinear(s[i]! / 255) * intensity;
    const dl = srgbToLinear(d / 255);
    const o = blend === 'additive' ? dl + sl * alpha : dl * (1 - alpha) + sl * alpha;
    return Math.round(linearToSrgb(Math.min(1, Math.max(0, o))) * 255);
  }) as [number, number, number];
}

/**
 * Layer draw order: emitter ids bottom to top. Layers draw in ascending `render.order` (absent = 0; later = on top);
 * equal orders keep emitter order (a stable sort). On the web an order is the batch `renderOrder` (times 2, so a
 * refraction batch draws right after its own order with +1) and a different order never shares a batch; in Unity
 * it is `sortingOrder = order * 1000 + emitter index`.
 */
export function drawSequence(emitters: readonly { id: string; render: { order?: number } }[]): string[] {
  return emitters
    .map((e, i) => ({ id: e.id, order: e.render.order ?? 0, i }))
    .sort((a, b) => a.order - b.order || a.i - b.i)
    .map((e) => e.id);
}
