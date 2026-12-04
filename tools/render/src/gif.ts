import { PNG } from 'pngjs';
import * as gifencNs from 'gifenc';

// CJS/ESM dual package: plain node exposes the module object as `default`, vitest exposes named exports
type Api = typeof gifencNs.default;
const ns = gifencNs as unknown as Api & { default?: Api };
const api = [ns, ns.default, (ns.default as unknown as { default?: Api } | undefined)?.default].find(
  (c) => typeof (c as Api | undefined)?.GIFEncoder === 'function',
) as Api;
const { GIFEncoder, quantize, applyPalette } = api;

/** Animated GIF, every frame `delayMs` long, looping forever. */
export function makeGif(frames: Buffer[], delayMs = 100): Buffer {
  const gif = GIFEncoder();
  for (const f of frames) {
    const { data, width, height } = PNG.sync.read(f);
    const rgba = new Uint8Array(data.buffer, data.byteOffset, data.length);
    const palette = quantize(rgba, 256);
    gif.writeFrame(applyPalette(rgba, palette), width, height, { palette, delay: delayMs });
  }
  gif.finish();
  return Buffer.from(gif.bytes());
}
