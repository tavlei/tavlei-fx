// Keep RGB energy from additive particles whose alpha is zero. The smallest
// valid straight-alpha representation has a >= every premultiplied channel.
// A PNG cannot also preserve additive blending over a bright destination.
export function straightPixels(src, out, n) {
  if (!Number.isInteger(n) || n <= 0 || src.length !== n * n * 4 || src.length !== out.length)
    throw Error('Pixel size mismatch');
  let visible = 0;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const offset = (j * n + i) * 4,
        q = ((n - 1 - j) * n + i) * 4;
      const r = src[offset],
        g = src[offset + 1],
        b = src[offset + 2];
      const a = Math.max(r, g, b, src[offset + 3]);
      if (a > 4) visible++;
      out[q] = a ? Math.round((r * 255) / a) : 0;
      out[q + 1] = a ? Math.round((g * 255) / a) : 0;
      out[q + 2] = a ? Math.round((b * 255) / a) : 0;
      out[q + 3] = a;
    }
  return visible;
}
export const grids = [4, 6, 8],
  sizes = [128, 256, 512];
export function gridInfo(grid, tile, seconds) {
  const side = grid * tile;
  if (
    !grids.includes(grid) ||
    !(sizes.includes(tile) || (grid === 4 && tile === 192)) ||
    side > 2048 ||
    !(seconds > 0 && seconds <= 126)
  )
    throw Error('Invalid sheet dimensions or duration');
  const count = grid ** 2;
  const frames = {};
  const frameMs = (seconds * 1000) / count;
  for (let i = 0; i < count; i++) {
    const frame = { x: (i % grid) * tile, y: Math.floor(i / grid) * tile, w: tile, h: tile };
    frames['fx_' + String(i).padStart(3, '0')] = {
      frame,
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: tile, h: tile },
      sourceSize: { w: tile, h: tile },
      duration: Math.round(frameMs * (i + 1)) - Math.round(frameMs * i),
    };
  }
  return {
    frames,
    animations: { effect: Object.keys(frames) },
    meta: {
      app: 'Tavlei FX',
      version: '1',
      image: 'effect.png',
      format: 'RGBA8888',
      size: { w: side, h: side },
      scale: '1',
      frameTags: [{ name: 'effect', from: 0, to: count - 1, direction: 'forward' }],
    },
  };
}

// GIF stores centiseconds. Some decoders turn delays shorter than 20 ms
// into a long pause. Merge adjacent samples before quantizing the clock.
export function gifPlan(frames, seconds) {
  if (
    !Number.isInteger(frames) ||
    frames < 1 ||
    frames > 64 ||
    !Number.isFinite(seconds) ||
    seconds <= 0 ||
    seconds > 126
  )
    throw Error('Invalid clip');
  const ticks = Math.max(2, Math.round(seconds * 100));
  const count = Math.min(frames, Math.floor(ticks / 2));
  const boundary = (i) => Math.round((i * ticks) / count);
  return Array.from({ length: count }, (_, i) => ({
    index: Math.floor(((i + 0.5) * frames) / count),
    delay: 10 * (boundary(i + 1) - boundary(i)),
  }));
}
