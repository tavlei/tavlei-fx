// Only compress copies for the website. The parity rig, source textures and
// release archives retain the original bytes. Both paths verify decoded RGBA.
import { pinned } from '../../scripts/site-overlay.mjs';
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

// Preserve RGB even behind fully transparent texels. Any provenance
// containing a digest pins the encoded file as well as the pixels.
export function packTexture(original, provenance) {
  if (pinned(provenance)) return original;
  if (!plainFrame(original)) return original;
  if (original.readUInt32BE(16) * original.readUInt32BE(20) > 4096 * 4096) return original;
  const image = PNG.sync.read(original);
  const { data } = image;
  let gray = true;
  let opaque = true;
  for (let i = 0; i < data.length && (gray || opaque); i += 4) {
    if (data[i] !== data[i + 1] || data[i] !== data[i + 2]) gray = false;
    if (data[i + 3] !== 255) opaque = false;
  }
  const colorType = (gray ? 0 : 2) + (opaque ? 0 : 4);
  const packed = PNG.sync.write(image, { colorType, deflateLevel: 9, deflateStrategy: 0 });
  if (packed.length >= original.length) return original;
  const check = PNG.sync.read(packed);
  if (check.width !== image.width || check.height !== image.height || !check.data.equals(data))
    throw Error('Texture compression changed a pixel');
  return packed;
}

export function publishPoster(source, output) {
  const encoded = packPoster(readFileSync(source));
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, encoded);
}
