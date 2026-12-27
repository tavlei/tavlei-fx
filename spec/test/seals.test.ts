import { expect, it } from 'vitest';
import { patterns, sealFace, motePath } from '../src/seals';
import { fade } from '../src/layers';
import { readFileSync } from 'node:fs';
it('packs each moving engraving in sixteen tiles and assigns the same clock to both passes', () => {
  for (const name of patterns) {
    const parts = sealFace(name, 4, '#f44315', '#ffe231');
    const main = parts.find((p) => p.id === 'seal')!,
      back = parts.find((p) => p.id === 'etch')!;
    expect(main.textureSheet).toEqual(back.textureSheet);
    expect(main.textureSheet?.fps).toBe(8);
    expect(main.render.texture).toEqual({ file: 'textures/procedural/seal_' + name + '.png' });
    const url = new URL('../../textures/procedural/seal_' + name + '.png', import.meta.url);
    const png = readFileSync(url);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([768, 768]);
    expect(JSON.parse(readFileSync(new URL(url.href + '.provenance.json'), 'utf8')).generator.script).toBe(
      'tools/textures/procedural/seals.mjs',
    );
  }
});
it('places the final animated mote before the period wraps', () => {
  const all = motePath('trail', 3, 24, (a) => [Math.cos(a), 0, Math.sin(a)], fade('#fffb26'));
  expect(all.length).toBe(48);
  expect(all[46]!.bursts[0]!.time).toBeCloseTo(2.875, 5);
  expect(() => sealFace('iris', 3, '#ff2130', '#0234aa', { cycles: 0.5 })).toThrow();
});
