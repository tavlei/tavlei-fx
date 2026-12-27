import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Scene } from 'three';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';

for (const key of [
  'sunwall',
  'snow_warden',
  'mantis_plate',
  'clock_dome',
  'wing_bulwark',
  'snake_guard',
  'bloom_fort',
  'lighthouse_glass',
  'stone_ram',
  'jewel_iris',
  'eagle_kite',
  'sea_lily',
  'night_crescent',
  'forge_buckler',
  'rift_lock',
  'mist_fort',
  'lotus_guard',
  'stone_turtle',
  'silver_snowbird',
  'vigil_flame',
  'star_gate',
  'lucky_beetle',
  'royal_anchor',
  'ion_fortress',
]) {
  it('blocks a hit with ' + key + ' twice while the display stays active', () => {
    const file = new URL('../../../effects/shield/' + key + '/realistic.fx.json', import.meta.url);
    const fx = JSON.parse(readFileSync(file, 'utf8')) as Fxir;
    const joint: number[] = [];
    // Substitute only the assets. The clock, parent events and bursts are real.
    fx.emitters.forEach((e, i) => {
      e.render.texture = 'soft_circle';
      if (!e.render.mesh) return;
      if (/^guard_\d+$/.test(e.id)) joint.push(i);
      e.render.mesh = { procedural: 'quad' };
    });
    const app = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], seed: fx.seed });
    new Scene().add(app.object);
    const systems = (app as unknown as { systems: { particleNum: number }[] }).systems;
    const flash = systems[fx.emitters.findIndex((e) => e.id === 'flash')]!;
    const burst = systems[fx.emitters.findIndex((e) => e.id === 'chips')]!;
    const loop = Math.round(fx.duration * 60);
    const errors: number[] = [];
    try {
      for (let i = 0; i <= loop * 2 + 10; i++) {
        if (i === loop - 3 || i === loop + 78) app.proc();
        const phases = app.step(1 / 60);
        if (i > 3 && joint.reduce((n, id) => n + systems[id]!.particleNum, 0) !== 1) errors.push(i);
        if (i === loop - 3 || i === loop + 78) expect(phases).toContainEqual({ kind: 'phase', phase: 'proc' });
        if (i === loop - 6 || i === loop + 77) expect(flash.particleNum).toBe(0);
        if (i === loop + 6 || i === loop + 87) {
          expect(flash.particleNum).toBe(1);
          expect(burst.particleNum).toBeGreaterThan(0);
        }
      }
      expect(errors).toEqual([]);
    } finally {
      app.dispose();
    }
  });
}
