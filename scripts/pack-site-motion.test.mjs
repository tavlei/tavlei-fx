import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { packRecording, timing } from './pack-site-motion.mjs';

const { GIFEncoder } = createRequire(new URL('../tools/render/package.json', import.meta.url))('gifenc');
function example(repeat = 0) {
  const gif = GIFEncoder();
  const palette = [
    [0, 0, 0],
    [250, 99, 12],
  ];
  for (const delay of [120, 230, 90]) {
    gif.writeFrame(Uint8Array.from([0, 1, 1, 0]), 2, 2, { palette, delay, repeat });
  }
  gif.finish();
  return Buffer.from(gif.bytes());
}

test('a repeated frame still contributes its own delay', () => {
  for (const loop of [0, 3, 513]) {
    assert.deepEqual(timing(example(loop)), { width: 2, height: 2, loop, frames: [12, 23, 9] });
  }
});
test('truncated recordings and extra data never enter the compressor', () => {
  const bytes = example();
  for (let i = 0; i < bytes.length; i++) assert.equal(timing(bytes.subarray(0, i)), undefined);
  const extra = Buffer.concat([bytes, Buffer.from([0x01])]);
  assert.strictEqual(packRecording(extra), extra);
});
test('leave application-specific metadata, comments and unlooped files untouched', () => {
  const app = example();
  const i = app.indexOf('NETSCAPE2.0');
  assert.ok(i > 0);
  const comment = Buffer.concat([
    app.subarray(0, i - 3),
    Buffer.from([0x21, 0xfe, 1, 65, 0]),
    app.subarray(i - 3),
  ]);
  const foreign = Buffer.from(app);
  foreign[i] = 0x41;
  for (const b of [comment, foreign, example(-1)]) assert.strictEqual(packRecording(b), b);
});
