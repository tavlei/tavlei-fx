// A clockwork assembly must display one moving part at every rig tick,
// including between reference pictures and across the period boundary.
import { expect, it } from 'vitest';
import { Scene } from 'three';
import { playFx } from '../src/effect';
import windmill from '../../../effects/environment_loop/windmill/realistic.fx';
import smithy from '../../../effects/environment_loop/smithy/realistic.fx';
import dome from '../../../effects/environment_loop/observatory/realistic.fx';

for (const original of [windmill, smithy, dome])
  it('holds every pose in ' + original.id, () => {
    const fx = structuredClone(original);
    // Check timing without fetching material strips or triangle data in Node.
    for (const e of fx.emitters) {
      if (e.render.mesh) e.render.mesh = { procedural: 'quad' };
      e.render.texture = 'soft_circle';
    }
    const instance = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], seed: fx.seed });
    const systems = (instance as unknown as { systems: { particleNum: number }[] }).systems;
    new Scene().add(instance.object);
    const missing: number[] = [],
      doubled: number[] = [],
      base: number[] = [];
    for (let frame = 1; frame <= fx.duration * 60 * 2 + 8; frame++) {
      instance.step(1 / 60);
      if (frame <= 4) continue;
      let n = 0;
      fx.emitters.forEach((e, i) => {
        if (!e.render.mesh) return;
        if (e.id === 'structure') {
          if (systems[i]!.particleNum !== 1) base.push(frame);
        } else n += systems[i]!.particleNum;
      });
      if (!n) missing.push(frame);
      if (n > 1) doubled.push(frame);
    }
    instance.dispose();

    expect({ missing, doubled, base }).toEqual({ missing: [], doubled: [], base: [] });
  });
