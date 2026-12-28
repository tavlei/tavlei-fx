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

/** The fields of an emitter that decide its draw layer (`drawSequence`). Absent render fields: billboard, no material. */
export type DrawLayer = {
  id: string;
  render: { order?: number; mode?: string; texture?: unknown; mesh?: { file: string } | { procedural: string }; blend?: string; material?: string; cull?: string };
  trail?: unknown;
  textureSheet?: { cols: number; rows: number };
};

/**
 * Batch of a layer: emitters with equal keys (and equal order) draw as one batch on the web. three.quarks merges
 * systems whose material and renderer settings are equal: texture, blend, material plan, render mode (a trail is its
 * own mode), mesh cull, flipbook tiles and renderOrder. Opaque file meshes share geometry by file.
 * All other meshes retain separate emitter identities and their established order.
 * The material plan is keyed by the material name (two names with the same plan would merge on the web; no
 * effect does that).
 */
export function batchKey(e: DrawLayer): string {
  const r = e.render;
  const mode = e.trail ? 'trail' : (r.mode ?? 'billboard');
  return JSON.stringify([
    mode !== 'mesh' ? null : r.blend === 'opaque' && r.mesh && 'file' in r.mesh
      ? [r.mesh.file, r.cull ?? 'back'] : e.id,
    mode,
    r.texture ?? null,
    r.blend ?? null,
    r.material ?? null,
    e.textureSheet ? [e.textureSheet.cols, e.textureSheet.rows] : null,
  ]);
}

/**
 * Opaque mesh batches draw first and write depth. Within each pass layers draw
 * in ascending `render.order` (absent = 0). The depth test still masks hidden pixels.
 * Within one order the web draws batches (`batchKey`) in the order of their first emitter, and the emitters of a batch
 * together in emitter order: an emitter that shares a batch with an earlier one draws with it, under emitters listed
 * between them (explosion/magic: the rings, listed after the smoke puff, draw over the dome puffs listed after them).
 * On the web an order is the batch `renderOrder` (times 2, so a refraction batch draws right after its own order
 * with +1) and a different order never shares a batch; in Unity it is `sortingOrder = order * 1000 + rank` (rank =
 * place in this sequence within the order).
 */
export function drawSequence(emitters: readonly DrawLayer[]): string[] {
  const first = new Map<string, number>();
  const rows = emitters.map((e, i) => {
    const order = e.render.order ?? 0;
    const k = JSON.stringify([order, batchKey(e)]);
    if (!first.has(k)) first.set(k, i);
    return { id: e.id, pass: e.render.blend === 'opaque' ? 0 : 1, order, batch: first.get(k)!, i };
  });
  return rows.sort((a, b) => a.pass - b.pass || a.order - b.order || a.batch - b.batch || a.i - b.i).map((e) => e.id);
}
