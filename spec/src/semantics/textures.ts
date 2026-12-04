const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Alpha bytes, row-major, y down. */
export function proceduralTexture(name: 'soft_circle' | 'ring', size: number): Uint8Array {
  const out = new Uint8Array(size * size);
  const c = size / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c;
      const a = name === 'soft_circle' ? clamp01(1 - r) ** 2 : clamp01(1 - Math.abs(r - 0.8) / 0.2) ** 2;
      out[y * size + x] = Math.round(a * 255);
    }
  return out;
}
