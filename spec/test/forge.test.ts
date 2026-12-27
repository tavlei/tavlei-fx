import { expect, it } from 'vitest';
import { blast, forgeWall, jet, plume, slag } from '../src/forge';

it('preserves phase timing and explicit source anchors across forge layers', () => {
  const cue = {
    phase: 'release' as const,
    id: 'test',
    time: 0.119,
    lifetime: 0.84,
    size: 0.69,
    anchor: 'source' as const,
  };
  for (const layer of [
    jet(cue),
    plume(cue),
    slag(cue),
    blast(cue),
    forgeWall({ ...cue, height: 0.5, radius: 0.39, top: 0.52 }),
  ]) {
    expect(layer.phase).toBe('release');
    expect(layer.anchor).toBe('source');
    expect(layer.bursts[0]?.time).toBe(0.119);
  }
});
it('keeps a fraction of the fragment lifetime after the first ground hit', () => {
  const layer = slag({ phase: 'impact', id: 'test', height: 0.93, lifetime: 1.13 });
  expect((2 * layer.velocity![1]) / layer.gravity!).toBeLessThan(1.13);
  expect(layer.velocity![1] ** 2 / (2 * layer.gravity!)).toBeCloseTo(0.93);
});
