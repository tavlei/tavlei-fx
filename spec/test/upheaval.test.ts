import { expect, it } from 'vitest';
import { burstCore, rimLights } from '../src/upheaval';
import { upheaval } from '../src/summoning';
it('keeps all 24 impact meshes and both warning layers at the selected ground point', () => {
  expect(Object.keys(upheaval)).toHaveLength(24);
  for (const key of Object.keys(upheaval)) {
    const list = burstCore(
      key.slice(5) as Parameters<typeof burstCore>[0],
      'prism',
      'chipped',
      '#3d4a6d',
      '#ffd869',
      0.344,
      1.138,
      -15,
      1,
      0.199,
    );
    expect(list.every((e) => e.anchor === 'target')).toBe(true);
    expect(list.find((e) => e.render.mode === 'mesh')?.render).toMatchObject({
      mesh: { file: 'meshes/' + key + '.mesh.json' },
    });
    const sign = list.filter((e) => e.phase === 'telegraph');
    expect(sign).toHaveLength(2);
    expect(sign[0]?.textureSheet).toEqual(sign[1]?.textureSheet);
    expect(sign[0]?.lifetime).toBe(0.344);
  }
});
it('stages the rim lights in order and rejects invalid rise times', () => {
  const lights = rimLights(9, 0.71, 0.18, '#723a65', '#ccaeda', 0.576).filter((e) => !e.sub);
  expect(lights).toHaveLength(9);
  expect(lights[8]?.bursts[0]?.time).toBeCloseTo(0.53);
  expect(() => rimLights(1, 0.71, 0.18, '#723a65', '#ccaeda', 0.576)).toThrow();
  expect(() => burstCore('shell', 'prism', 'splash', '#3d4a6d', '#ffd869', 0.344, 1.138, -15, 1, 0.87)).toThrow();
});
