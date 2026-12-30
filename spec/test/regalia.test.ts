import { it, expect } from 'vitest';
import { regaliaPose, regaliaAura } from '../src/regalia';
import { regalia } from '../src/summoning';
it('poses wrap through the end of the cycle', () => {
  for (const motion of ['wheel', 'reverse', 'rise', 'sway', 'breath'] as const) {
    const a = regaliaPose(motion, 0, 0, 19),
      b = regaliaPose(motion, Math.PI * 2, 1, 19);
    for (let i = 0; i < 3; i++) {
      expect(a.p[i]).toBeCloseTo(b.p[i]!);
      const turns = (a.spin[i]! - b.spin[i]!) / 360;
      expect(turns).toBeCloseTo(Math.round(turns));
    }
    expect(a.size).toBeCloseTo(b.size);
  }
  expect(Object.keys(regalia)).toHaveLength(24);
});
it('will not place a non-positive shadow or tilt through the wearer', () => {
  expect(() => regaliaAura('gear_halo', 'sway', 'astral', 3, 71, '#ff5511', '#ffd121', 2.33)).toThrow(
    'Invalid regalia pose',
  );
});
