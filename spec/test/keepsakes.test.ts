import { it, expect } from 'vitest';
import { keepsakes } from '../src/summoning';
import { collect, present } from '../src/keepsakes';

it('builds each moving display on a single source and separates its collect input', () => {
  for (const name of Object.keys(keepsakes)) {
    const token = name.slice(5) as Parameters<typeof present>[0];
    const e = present(token, 3.2, '#fbb042', '#fff7c2', { spins: -1 });
    const frames = e.filter((f) => f.render.mesh);
    expect(frames.length).toBe(48);
    expect(
      frames.every(
        (f) => f.render.mesh && 'file' in f.render.mesh && f.render.mesh.file === 'meshes/' + name + '.mesh.json',
      ),
    ).toBe(true);
    expect(e.every((f) => f.phase === 'loop' || f.sub)).toBe(true);
    expect(new Set(e.map((f) => f.id)).size).toBe(e.length);
  }
  const burst = collect('crystals', '#46a8fe', '#fdfaff', 11);
  expect(burst.every((f) => f.anchor === 'source' && (f.phase === 'proc' || f.sub))).toBe(true);
  expect(burst.find((f) => f.id === 'pickup')?.textureSheet?.cols).toBe(4);
  expect(() => present('watch', 2, '#fbb042', '#ffffff', { spins: 0.75 })).toThrow();
});
