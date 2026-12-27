import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { warning, meter24 } from '../src/wayfinding';
it('pins the final danger frame through the impact flash', () => {
  for (const mask of ['sign_square', 'sign_cross', 'sign_donut', 'sign_lane', 'sign_arrow'] as const) {
    const [base, shape, edge] = warning(mask, 2.796, 1.42, 8);
    expect(shape!.textureSheet).toEqual(base!.textureSheet);
    expect(shape!.rotation).toBe(base!.rotation);
    expect(edge!.textureSheet?.startFrame).toBe(23);
    expect(edge!.phase).toBe('impact');
    expect(shape!.phase).toBe('telegraph');
  }
  expect(() => warning('sign_arrow', 1, 0)).toThrow();
});
it('uses square cells for the rectangular timer sheets', () => {
  const { cols, rows } = meter24();
  for (const key of ['square', 'cross', 'donut', 'lane', 'arrow', 'sector']) {
    const png = readFileSync(new URL('../../textures/procedural/sign_' + key + '.png', import.meta.url));
    expect(png.readUInt32BE(16) / cols).toBe(png.readUInt32BE(20) / rows);
  }
});
