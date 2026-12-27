import { expect, it } from 'vitest';
import { Scene } from 'three';
import { playFx } from '../src/effect';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';

for (const name of [
  'corkscrew',
  'starfish',
  'torus_knot',
  'razor',
  'ribbon_cage',
  'anemone',
  'dune',
  'event_horizon',
  'wingbeats',
  'blossom',
  'twin_coil',
  'clockface',
  'cinders',
  'ion_shell',
  'fish_school',
  'hail',
  'spool',
  'maypole',
  'thornwheel',
  'singularity',
  'chains',
  'hourglass',
  'jellyfish',
  'spokes',
]) {
  it('keeps ' + name + ' visible through two turns and lets it stop', () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../../effects/vortex/' + name + '/realistic.fx.json', import.meta.url), 'utf8'),
    ) as Fxir;
    const poses: number[] = [];
    fx.emitters.forEach((e, i) => {
      e.render.texture = 'soft_circle';
      if (!e.render.mesh) return;
      if (/^spin_\d+$/.test(e.id)) poses.push(i);
      e.render.mesh = { procedural: 'quad' };
    });
    const loop = fx.phases.find((p) => p.name === 'loop')!;
    const step = Math.round((loop.end - loop.start) * 60);
    expect(poses.length * 2).toEqual(step);
    const instance = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], seed: fx.seed });
    const systems = (instance as unknown as { systems: { particleNum: number }[] }).systems;
    const active = () => poses.reduce((n, i) => n + systems[i]!.particleNum, 0);
    new Scene().add(instance.object);
    const missed: number[] = [];
    try {
      const start = Math.round(loop.start * 60);
      for (let i = 1; i <= start + 2 * step + 11; i++) {
        instance.step(1 / 60);
        if (i > start + 4 && active() !== 1) missed.push(i);
      }
      expect(missed).toEqual([]);
      instance.stop();
      for (let i = 0; i < 50; i++) instance.step(1 / 60);
      expect(active()).toBe(0);
    } finally {
      instance.dispose();
    }
  });
}
