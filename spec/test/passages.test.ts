import { it, expect } from 'vitest';
import { departures, arrivals, passage } from '../src/passages';
it('converges during windup or expands from impact, with matched silhouette frames', () => {
  const keys = [...arrivals, ...departures];
  expect(new Set(keys).size).toBe(24);
  for (const name of keys) {
    const rows = passage(name, ['#ffffff', '#ff8800', '#552211'], 1.2, 8, 0.1, 1.231, 0.51);
    const faces = rows.filter((e) => e.textureSheet);
    expect(faces.length).toBe(2);
    expect(faces[0]!.textureSheet).toEqual(faces[1]!.textureSheet);
    expect(faces[0]!.render.texture).toEqual({ file: 'textures/procedural/visit_' + name + '.png' });
    expect(faces[0]!.sizeOverLifetime).toEqual(faces[1]!.sizeOverLifetime);
    expect(rows.filter((e) => e.trail)).toHaveLength(8);
    expect(rows.some((e) => e.phase === 'anticipation')).toBe((arrivals as readonly string[]).includes(name));
    expect(new Set(rows.map((e) => e.id)).size).toBe(rows.length);
  }
});

import { readFileSync } from 'node:fs';
import type { Fxir } from '../src/fxir';
it('schedules every flash and pressure front inside its emitting phase', () => {
  for (const [role, names] of [
    ['spawn', arrivals],
    ['death', departures],
  ] as const)
    for (const name of names) {
      const file = new URL('../../effects/' + role + '/' + name + '/realistic.fx.json', import.meta.url);
      const fx = JSON.parse(readFileSync(file, 'utf8')) as Fxir;
      for (const e of fx.emitters) {
        if (!e.phase || e.sub) continue;
        const active = fx.phases.find((p) => p.name === e.phase)!;
        for (const b of e.bursts)
          expect(b.time + 1 / 60, fx.id + '/' + e.id).toBeLessThan(active.end - active.start);
      }
    }
});
