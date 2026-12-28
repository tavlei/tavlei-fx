import { expect, it } from 'vitest';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner } from '../src/render';

// Each plate moves through the other. Their layer order never changes.
it('shows the closest solid plate on both renderers, in either depth order', async () => {
  const fxPath = resolve(__dirname, '../../../spec/test/fixtures/solid-plates.json');
  const runner = await createRunner();
  try {
    for (const renderer of ['webgl', 'webgpu'] as const) {
      const { frames } = await runner.run({ fxPath, renderer, seed: 19, size: [128, 128] });
      for (const [i, bytes] of frames.entries()) {
        const { width, height, data } = PNG.sync.read(bytes);
        const center = ((height / 2) * width + width / 2) * 4;
        const pixel = Array.from(data.slice(center, center + 4));
        const expected = i < frames.length / 2 ? [255, 0, 0, 255] : [0, 0, 255, 255];
        expect(pixel, renderer + ' frame ' + i).toEqual(expected);
      }
    }
  } finally {
    await runner.close();
  }
}, 120000);
