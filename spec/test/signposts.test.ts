import { it, expect } from 'vitest';
import { signpost, badgeKeys } from '../src/signposts';
import { readFileSync } from 'node:fs';
it('keeps each hand-drawn badge in sync through open, loop and close', () => {
  expect(new Set(badgeKeys).size).toEqual(24);
  for (const key of badgeKeys) {
    const emitters = signpost(key, 2.4, '#68a8b5', '#deedea', 'scan', 2.166, 0.314);
    expect(emitters.every((e) => e.anchor === 'source')).toBe(true);
    const tex = 'textures/procedural/signpost_' + key + '.png';
    const symbols = emitters.filter((e) => typeof e.render.texture === 'object' && e.render.texture.file === tex);
    expect(symbols.map((e) => e.textureSheet?.mode)).toEqual(['fps', 'lifetime', 'fps']);
    const bytes = readFileSync(new URL('../../' + tex, import.meta.url));
    expect(bytes.readUInt32BE(16)).toEqual(768);
    expect(bytes.readUInt32BE(20)).toEqual(768);
    const source = JSON.parse(readFileSync(new URL('../../' + tex + '.provenance.json', import.meta.url), 'utf8'));
    expect(source.generator.script).toBe('tools/textures/procedural/signposts.mjs');
    expect(source.output_licence).toBe('CC0-1.0');
  }
});
it('rejects an invisible panel', () =>
  expect(() => signpost('talk', 2, '#68a8b5', '#deedea', 'pin', 0, 0.46)).toThrow());
