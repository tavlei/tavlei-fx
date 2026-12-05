// Prepare a PNG for the Decisions API: Jev takes PNG/JPEG, 256..1568 px per side, at most 2,458,624 px in total
// (OpenRouter Multimodal Decisions guide). Contact sheets are about 2051x1538, so they are scaled down (area average).
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

export type ImageLimits = { maxSide: number; minSide: number; maxPixels: number };

export type PreparedImage = { dataUrl: string; width: number; height: number; scaled: boolean; bytes: number };

export function fitSize(w: number, h: number, lim: ImageLimits): { width: number; height: number } {
  const k = Math.min(1, lim.maxSide / Math.max(w, h), Math.sqrt(lim.maxPixels / (w * h)) * 0.999);
  return { width: Math.max(1, Math.floor(w * k)), height: Math.max(1, Math.floor(h * k)) };
}

/** Area-average downscale of an RGBA PNG; alpha is composited over black first (sheets are opaque already). */
export function downscale(src: PNG, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  const sx = src.width / width;
  const sy = src.height / height;
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor(y * sy);
    const y1 = Math.max(y0 + 1, Math.min(src.height, Math.ceil((y + 1) * sy)));
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor(x * sx);
      const x1 = Math.max(x0 + 1, Math.min(src.width, Math.ceil((x + 1) * sx)));
      let r = 0, g = 0, b = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * src.width + xx) * 4;
          const a = src.data[i + 3]! / 255;
          r += src.data[i]! * a; g += src.data[i + 1]! * a; b += src.data[i + 2]! * a; n++;
        }
      }
      const o = (y * width + x) * 4;
      out.data[o] = Math.round(r / n); out.data[o + 1] = Math.round(g / n); out.data[o + 2] = Math.round(b / n); out.data[o + 3] = 255;
    }
  }
  return out;
}

export function prepareImage(path: string, lim: ImageLimits): PreparedImage {
  let src: PNG;
  try {
    src = PNG.sync.read(readFileSync(path));
  } catch (e) {
    throw new Error(`${path}: cannot read as PNG (${(e as Error).message}). What to do: render the contact sheet again.`);
  }
  if (Math.min(src.width, src.height) < lim.minSide) {
    throw new Error(`${path}: ${src.width}x${src.height} is below the ${lim.minSide} px minimum Jev accepts. What to do: render a larger sheet.`);
  }
  const fit = fitSize(src.width, src.height, lim);
  const scaled = fit.width !== src.width || fit.height !== src.height;
  const png = scaled ? downscale(src, fit.width, fit.height) : src;
  const buf = scaled ? PNG.sync.write(png) : readFileSync(path);
  return { dataUrl: `data:image/png;base64,${buf.toString('base64')}`, width: png.width, height: png.height, scaled, bytes: buf.length };
}

/** Compose equal frames into a grid sheet with 1 px black gutters (frames are PNG buffers of the same size). */
export function composeSheet(frames: Buffer[], cols: number): Buffer {
  const pngs = frames.map((b) => PNG.sync.read(b));
  const { width: w, height: h } = pngs[0]!;
  const rows = Math.ceil(pngs.length / cols);
  const sheet = new PNG({ width: cols * w + (cols - 1), height: rows * h + (rows - 1) });
  for (let i = 3; i < sheet.data.length; i += 4) sheet.data[i] = 255;
  pngs.forEach((p, i) => PNG.bitblt(p, sheet, 0, 0, w, h, (i % cols) * (w + 1), Math.floor(i / cols) * (h + 1)));
  return PNG.sync.write(sheet);
}

/** Same as prepareImage but from an in-memory PNG. */
export function prepareImageBuffer(buf: Buffer, lim: ImageLimits, label = 'image'): PreparedImage {
  const src = PNG.sync.read(buf);
  if (Math.min(src.width, src.height) < lim.minSide) {
    // Jev needs 256 px per side at least: scale small frames up (nearest) instead of failing.
    const k = Math.ceil(lim.minSide / Math.min(src.width, src.height));
    const up = new PNG({ width: src.width * k, height: src.height * k });
    for (let y = 0; y < up.height; y++) for (let x = 0; x < up.width; x++) {
      const s = (Math.floor(y / k) * src.width + Math.floor(x / k)) * 4;
      up.data.set(src.data.subarray(s, s + 4), (y * up.width + x) * 4);
    }
    return prepareImageBuffer(PNG.sync.write(up), lim, label);
  }
  const fit = fitSize(src.width, src.height, lim);
  const scaled = fit.width !== src.width || fit.height !== src.height;
  const out = scaled ? PNG.sync.write(downscale(src, fit.width, fit.height)) : buf;
  return { dataUrl: `data:image/png;base64,${out.toString('base64')}`, width: fit.width, height: fit.height, scaled, bytes: out.length };
}
