import { expect, it } from 'vitest';
import { conductor, streamers, filings, ozone, panel } from '../src/voltage';
it('emits a two-exposure arc under a single anchor', () => {
  const [leader, arc] = streamers('fork', 'loop', [0.32, 1, 0], [0.04, -0.49, 0], 0.22, 0.34, 0.12, 'source', 3);
  expect(leader!.loop).toBe(true);
  expect(leader!.bursts[0]!.time).toBe(0.22);
  expect(leader!.anchor).toBe(arc!.anchor);
  expect(arc!.textureSheet).toMatchObject({ rows: 2, cols: 1, startFrame: 1 });
  expect(arc!.loop).toBe(false);
});
it('keeps electrical layers in world space and draws each face of a panel', () => {
  const line = conductor('wire', [0.4, 0, 0], [0.21, 0.4, 0.18], 0.079, 2.5);
  expect(line.map((e) => e.anchor)).toEqual(Array(4).fill('source'));
  const debris = filings('copper', 'impact', 19, 2, [0, 1, 0.05], 0.54);
  expect(debris.bursts).toEqual([{ count: 19, time: 0 }]);
  expect(debris.collision?.plane).toBe('ground');
  expect(ozone('smoke', 'linger').textureSheet).toMatchObject({ cols: 8, rows: 8, mode: 'lifetime' });
  expect(ozone('smoke', 'linger').lifetime).toEqual([1.18, 2.12]);
  expect(panel('optic_guard').cull).toBe('none');
});
