import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { gifPlan } from './atlas.mjs';

// Encode one canvas tile at a time. Reuse the current capture so neither
// the mixer camera nor the timeline advances during export.
export async function gifClip({ sheet, grid, tile, seconds }, backdrop, signal, progress) {
  const plan = gifPlan(grid * grid, seconds);
  const gif = GIFEncoder();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = tile;
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  ctx.fillStyle = backdrop === 'paper' ? '#e8e8ec' : '#101014';
  for (const [i, { index, delay }] of plan.entries()) {
    signal.throwIfAborted();
    ctx.fillRect(0, 0, tile, tile);
    ctx.drawImage(
      sheet,
      (index % grid) * tile,
      Math.floor(index / grid) * tile,
      tile,
      tile,
      0,
      0,
      tile,
      tile,
    );
    const pixels = ctx.getImageData(0, 0, tile, tile).data;
    const palette = quantize(pixels, 256);
    gif.writeFrame(applyPalette(pixels, palette), tile, tile, { palette, delay, repeat: 0 });
    progress(i + 1, plan.length);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  signal.throwIfAborted();
  gif.finish();
  return { bytes: gif.bytes(), filename: 'tavlei-fx-' + tile + 'px.gif', mime: 'image/gif' };
}
