import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { strokes, sweep } from '../src/fencing';
it('gives the cutting edge and body the same launch, duration and grid', () => {
  expect(new Set(strokes).size).toBe(strokes.length);
  for (const key of strokes) {
    const pair = sweep('cut', key, 0.731, '#5588ff', '#befcff', { delay: 0.062, turn: 36 });
    expect(pair).toHaveLength(6);
    for (const i of [0, 2, 4]) {
      const launch = pair[i]!,
        layer = pair[i + 1]!;
      expect(launch.bursts[0]?.time).toBe(0.062);
      expect(launch.velocity).toEqual(pair[0]!.velocity);
      expect(layer.lifetime).toBe(0.731);
      expect(layer.textureSheet).toEqual({ cols: 4, rows: 4, mode: 'lifetime' });
      expect(layer.rotation).toBe(36);
      expect(layer.render.texture).toEqual({
        file: 'textures/procedural/' + (i === 0 ? 'edge_' : 'cut_') + key + '.png',
      });
    }
    const src = new URL('../../textures/procedural/cut_' + key + '.png', import.meta.url);
    const png = readFileSync(src);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1024, 1024]);
    expect(JSON.parse(readFileSync(new URL(src.href + '.provenance.json'), 'utf8')).generator.script).toBe(
      'tools/textures/procedural/fencing.mjs',
    );
  }
});
