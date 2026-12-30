// Deterministic linear masks for transparent particles. Each texel returns
// coverage (0..1) or a pair of [coverage, reflectance] in unassociated alpha.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { relative, sep } from 'node:path';
const { PNG } = createRequire(new URL('../../render/package.json', import.meta.url))('pngjs');
export const clamp = (x) => Math.min(1, Math.max(0, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export const bell = (x) => Math.exp(-x * x);
export const mix = (a, b, f) => a + (b - a) * f;
export function hash(i, j, seed = 7) {
  let t = Math.imul(i, 1597334677) ^ Math.imul(j, 3812015801) ^ seed;
  t = Math.imul(t ^ (t >>> 16), 0x7feb352d);
  t = Math.imul(t ^ (t >>> 15), 0x846ca68b);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, seed = 7) {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = smooth(0, 1, x - i),
    b = smooth(0, 1, y - j);
  return mix(
    mix(hash(i, j, seed), hash(i + 1, j, seed), a),
    mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a),
    b,
  );
}
export function turbulence(x, y, seed = 7) {
  let f = 0;
  for (let n = 0; n < 5; n++) {
    f += noise(x, y, seed + n) * 0.5 ** (n + 1);
    [x, y] = [x * 1.69 + y * 1.22, y * 1.69 - x * 1.22];
  }
  return f;
}
export const length = Math.hypot;
export const sdBox = (x, y, w, h, r = 0) => {
  const u = Math.abs(x) - w + r,
    v = Math.abs(y) - h + r;
  return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(0, u), Math.max(0, v)) - r;
};
export function segment(x, y, a, b, c, d) {
  const t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2));
  return length(x - mix(a, c, t), y - mix(b, d, t));
}
/** Coordinate range per cell is -1..1; a row-major index selects the frame. */
export function generator(moduleUrl, date = '2026-12-27') {
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const script = relative(root, fileURLToPath(moduleUrl)).split(sep).join('/');
  if (!/^tools\/[a-zA-Z0-9_/-]+\.mjs$/.test(script)) throw Error('Expected a generator under tools/');
  const directory = new URL('../../../textures/procedural/', import.meta.url);
  const check = process.argv.includes('--check');
  if (!check) mkdirSync(directory, { recursive: true });
  const emit = (name, data) => {
    const dest = new URL(name, directory);
    if (check) {
      if (!readFileSync(dest).equals(Buffer.from(data))) throw Error('Rebuild ' + name + ' with ' + script);
    } else writeFileSync(dest, data);
  };
  return function mask(
    name,
    description,
    shade,
    { side = 256, cols = 1, rows = 1, samples = 2, palette, timing } = {},
  ) {
    const width = cols * side,
      height = rows * side,
      im = new PNG({ width, height });
    let visible = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const frame = Math.floor(y / side) * cols + Math.floor(x / side);
        let a = 0,
          light = 0;
        for (let j = 0; j < samples; j++)
          for (let i = 0; i < samples; i++) {
            const px = (2 * ((x % side) + (i + 0.5) / samples)) / side - 1;
            const py = (2 * ((y % side) + (j + 0.5) / samples)) / side - 1;
            const raw = shade(px, py, frame),
              [alpha, value] = Array.isArray(raw) ? raw : [raw, 1];
            if (!Number.isFinite(alpha + value)) throw Error('Non-finite pixel in ' + name);
            a += clamp(alpha);
            light += clamp(value) * clamp(alpha);
          }
        const at = (y * width + x) * 4;
        const lum = a ? Math.round((255 * light) / a) : 255;
        if (palette) {
          const channels = palette(lum / 255, ((x % side) + 0.5) / side, 1 - ((y % side) + 0.5) / side);
          if (channels.length !== 3 || !channels.every(Number.isFinite)) throw Error('Invalid pigment in ' + name);
          for (let c = 0; c < 3; c++) im.data[at + c] = Math.round(255 * clamp(channels[c]));
        } else im.data[at] = im.data[at + 1] = im.data[at + 2] = lum;
        im.data[at + 3] = Math.round((255 * a) / (samples * samples));
        if (im.data[at + 3] > 20) visible++;
      }
    if (visible < 64) throw Error('Empty texture ' + name);
    const asset = name + '.png';
    emit(asset, PNG.sync.write(im));
    emit(
      asset + '.provenance.json',
      JSON.stringify(
        {
          asset,
          kind: description,
          ...(timing
            ? { flipbook: { cols, rows, frames: cols * rows, cell: side, timing, alpha: 'straight' } }
            : {}),
          generator: {
            script,
            tool: 'Original procedural shading in Node.js with pngjs. No source images.',
          },
          output_licence: 'CC0-1.0',
          ai_generated: false,
          date,
        },
        null,
        2,
      ) + '\n',
    );
  };
}
