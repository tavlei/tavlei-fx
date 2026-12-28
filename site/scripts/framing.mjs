import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { PNG } = createRequire(new URL('../../tools/render/package.json', import.meta.url))('pngjs');
// CSS framing for thumbnails only. Keep the original reference untouched.
export function framing(file, bg, maxZoom = 2.35) {
  const { data, width, height } = PNG.sync.read(readFileSync(file));
  const channel = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
  let x0 = width,
    y0 = height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = 4 * (y * width + x);
      if (
        Math.max(
          Math.abs(data[i] - channel[0]),
          Math.abs(data[i + 1] - channel[1]),
          Math.abs(data[i + 2] - channel[2]),
        ) < 18
      )
        continue;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  if (x1 < 0) return [1, 0, 0];
  const scale = Math.max(1, Math.min(maxZoom, (width * 0.88) / (x1 - x0 + 1), (height * 0.84) / (y1 - y0 + 1)));
  const x = 100 * (0.5 - (x1 + x0 + 1) / (2 * width)),
    y = 100 * (0.5 - (y1 + y0 + 1) / (2 * height));
  return [scale, x, y].map((n) => Number(n.toFixed(3)));
}
