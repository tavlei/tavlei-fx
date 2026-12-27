import { it, expect } from 'vitest';
import { gateways } from '../src/summoning';
import { threshold } from '../src/gateways';
import { readFileSync } from 'node:fs';
it('locks the solid doorway to a single full two-sided landscape cycle', () => {
  for (const name of Object.keys(gateways) as Array<keyof typeof gateways>) {
    const short = name.slice(6) as Parameters<typeof threshold>[0];
    const e = threshold(short, 2.4, '#ffccaa', '#ccffee', 1.18);
    const pick = (id: string) => e.find((m) => m.id === id)!;
    const panel = pick('beyond'),
      frame = pick('frame');
    expect(frame.render.mesh).toEqual({ file: 'meshes/' + name + '.mesh.json' });
    expect(frame.lifetime).toEqual(panel.lifetime);
    expect(frame.rotation3d).toEqual(panel.rotation3d);
    expect(panel.render.cull).toBe('none');
    expect(panel.render.texture).toEqual({ file: 'textures/procedural/door_' + short + '.png' });
    expect(pick('frame_place').velocity).toEqual(pick('beyond_place').velocity);
    expect(pick('frame_place').bursts).toEqual(pick('beyond_place').bursts);
    const png = readFileSync(new URL('../../textures/procedural/door_' + short + '.png', import.meta.url));
    expect(png.readUInt32BE(16)).toEqual(4 * 208);
    expect(png.readUInt32BE(20)).toEqual(4 * 208);
    expect(panel.textureSheet!.fps! * 2.4).toBeCloseTo(16);
  }
  expect(() => threshold('fir', 0.241, '#ffccaa', '#ccffee', 1.6)).toThrow();
});
