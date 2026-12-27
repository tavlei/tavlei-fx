import { expect, it } from 'vitest';
import { seasons, horizon, windborne } from '../src/season';
import { readFileSync } from 'node:fs';
it('registers each new weather loop as a square 16-frame sheet', () => {
  expect(new Set(seasons).size).toBe(24);
  for (const name of seasons) {
    const texture = 'textures/procedural/season_' + name + '.png';
    const layer = horizon('cloud', name, [0, 0, 0], 2.1, 3.2, 2, '#f4ddd2', 0.94)[1]!;
    expect(layer.render.texture).toEqual({ file: texture });
    expect(layer.textureSheet).toMatchObject({ cols: 4, rows: 4, fps: 10 });
    const png = readFileSync(new URL('../../' + texture, import.meta.url));
    expect(png.readUInt32BE(16)).toEqual(png.readUInt32BE(20));
    expect(png.readUInt32BE(16) % 4).toEqual(0);
  }
});
it('places successive emissions along the axis perpendicular to the main drift', () => {
  const list = windborne(
    'seed',
    'mint',
    3,
    11,
    [0.12, 1.11, 0],
    [0.17, -1.21, 0.038],
    1.2,
    0.32,
    '#8fb836',
    '#367829',
  );
  const left = list.filter((e) => !e.sub);
  expect(left).toHaveLength(11);
  expect(new Set(left.map((e) => e.velocity?.[0])).size).toBe(11);
  expect(new Set(left.map((e) => e.velocity?.[1])).size).toBe(1);
  expect(() => horizon('a', 'star', [0, 0, 0], 2, 1, 0.5, '#fafbfc', 0.74)).toThrow();
});
