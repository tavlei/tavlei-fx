// Losslessly encode only the public motion copies. Leave the source
// rig renders, parity runs, artist references and download archives alone.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { writeOverlay } from './site-overlay.mjs';

// Inspect only the envelope of a gifenc recording. Frame rectangles,
// palettes and disposal methods may change when motion is delta encoded.
// Preserve every frame delay, including the last one, and the loop count.
// Skip files with extra metadata or an unfamiliar application extension.
export function timing(b) {
  if (b.length < 14 || b.subarray(0, 6).toString() !== 'GIF89a') return;
  const width = b.readUInt16LE(6),
    height = b.readUInt16LE(8);
  if (!width || !height || width > 1024 || height > 1024) return;
  const palette = (bits) => (bits & 128 ? 3 * (2 << (bits & 7)) : 0);
  let p = 13 + palette(b[10]),
    loop,
    delay;
  const frames = [];
  while (p < b.length) {
    const tag = b[p++];
    if (tag === 0x3b) {
      if (p === b.length && delay === undefined && loop !== undefined && frames.length)
        return { width, height, loop, frames };
      return;
    }
    if (tag === 0x21) {
      const kind = b[p++];
      if (kind === 0xff) {
        if (loop !== undefined || b[p] !== 11 || b.subarray(p + 1, p + 12).toString() !== 'NETSCAPE2.0')
          return;
        if (b[p + 12] !== 3 || b[p + 13] !== 1 || b[p + 16] !== 0) return;
        loop = b.readUInt16LE(p + 14);
        p += 17;
      } else if (kind === 0xf9) {
        if (delay !== undefined || b[p] !== 4 || b[p + 5] !== 0) return;
        delay = b.readUInt16LE(p + 2);
        p += 6;
      } else return;
    } else if (tag === 0x2c) {
      if (!delay || frames.length >= 60 || p + 9 >= b.length) return;
      if (
        b.readUInt16LE(p) + b.readUInt16LE(p + 4) > width ||
        b.readUInt16LE(p + 2) + b.readUInt16LE(p + 6) > height
      )
        return;
      frames.push(delay);
      delay = undefined;
      p += 9 + palette(b[p + 8]) + 1;
      while (p < b.length && b[p]) p += b[p] + 1;
      p++;
    } else return;
  }
}

// FFmpeg composites the whole image, including the pixels inherited
// from earlier frames. Compare one decoded loop with the original.
function hashes(input, count) {
  const report = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-threads',
      '1',
      '-ignore_loop',
      '1',
      '-f',
      'gif',
      '-i',
      'pipe:0',
      '-filter_threads',
      '1',
      '-map',
      '0:v:0',
      '-fps_mode',
      'passthrough',
      '-c:v',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-threads',
      '1',
      '-hash',
      'sha256',
      '-f',
      'framehash',
      '-',
    ],
    { input, encoding: 'utf8', timeout: 30000 },
  );
  if (report.split('\n').filter((s) => /^0,.*[a-f0-9]{64}$/.test(s.trim())).length !== count)
    throw Error('Cannot verify all frames');
  return report;
}

export function packRecording(original) {
  const before = timing(original);
  if (!before) return original;
  const candidate = execFileSync('gifsicle', ['--careful', '-O3', '--no-warnings'], {
    input: original,
    timeout: 30000,
    maxBuffer: Math.max(4 * 1024 * 1024, original.length * 2),
  });
  if (candidate.length >= original.length || !isDeepStrictEqual(timing(candidate), before)) return original;
  if (hashes(original, before.frames.length) !== hashes(candidate, before.frames.length))
    throw Error('Decoded motion differs');
  return candidate;
}

export function packSiteMotion(source, destination) {
  const rows = JSON.parse(readFileSync(join(source, 'preview/index.json'), 'utf8'));
  if (!Array.isArray(rows) || !rows.length) throw Error('Missing preview index');
  const paths = rows.map(({ slug }) => {
    if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug)) throw Error('Invalid study slug');
    return 'preview/motion/' + slug + '.gif';
  });
  if (new Set(paths).size !== paths.length) throw Error('Duplicate study');
  return writeOverlay(source, destination, paths, (path, original) => {
    try {
      return packRecording(original);
    } catch (cause) {
      throw Error('Failed to pack ' + path, { cause });
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [source, destination, extra] = process.argv.slice(2);
  if (!source || !destination || !/^out\/[a-zA-Z0-9_-]+$/.test(destination) || extra !== undefined)
    throw Error('Usage: node scripts/pack-site-motion.mjs <site> out/<fresh-folder>');
  if (existsSync(destination)) throw Error('Choose a fresh output folder');
  const report = packSiteMotion(resolve(source), destination);
  console.log(
    'Scanned',
    report.scanned,
    'recordings. Packed',
    report.changed.length,
    'and saved',
    report.saved,
    'bytes.',
  );
}
