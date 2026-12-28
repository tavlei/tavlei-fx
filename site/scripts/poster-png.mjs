// The WebGL rig renders RGBA on a solid background. Drop the opaque
// channel only in copies destined for the grid. The parity frames, FXIR
// textures, sprite sheets and release archives remain the source of truth.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const { PNG } = createRequire(new URL('../../tools/render/package.json', import.meta.url))('pngjs');

function plainFrame(bytes) {
  // Do not discard a profile, physical scale, text or animation chunk.
  if (bytes.length < 45 || bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a') return false;
  if (bytes.readUInt32BE(8) !== 13 || bytes.toString('ascii', 12, 16) !== 'IHDR') return false;
  if (bytes[24] !== 8 || bytes[25] !== 6 || bytes[28] !== 0) return false;
  for (let i = 33; i + 12 <= bytes.length; ) {
    const size = bytes.readUInt32BE(i);
    const type = bytes.toString('ascii', i + 4, i + 8);
    i += size + 12;
    if (type === 'IEND') return size === 0 && i === bytes.length;
    if (type !== 'IDAT') return false;
  }
  return false;
}

export function packPoster(original) {
  if (!plainFrame(original)) return original;
  const rgba = PNG.sync.read(original);
  for (let i = 3; i < rgba.data.length; i += 4) if (rgba.data[i] !== 255) return original;
  const rgb = PNG.sync.write(rgba, { colorType: 2, deflateLevel: 9, deflateStrategy: 0 });
  if (rgb.length >= original.length) return original;
  const check = PNG.sync.read(rgb);
  if (check.width !== rgba.width || check.height !== rgba.height || !check.data.equals(rgba.data)) {
    throw Error('Poster differs from its rendered frame');
  }
  return rgb;
}

export function publishPoster(source, output) {
  const encoded = packPoster(readFileSync(source));
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, encoded);
}
