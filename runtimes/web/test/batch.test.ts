import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { Fxir } from '@tavlei-fx/spec';
import { createFx, FxBatch, getTexture, playFx, type Fx, type TextureName } from '../src/index';
import beam from '../../../effects/beam/pillar/toon.fx.json';
import vector from '../../../spec/test-vectors/semantics-effect.json';

const realRandom = Math.random;
afterEach(() => {
  Math.random = realRandom;
});
const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const DT = 1 / 60;
const webgl = { isWebGLRenderer: true } as unknown as THREE.WebGLRenderer;
const webgpu = { isWebGPURenderer: true } as unknown as Parameters<typeof createFx>[0]['renderer'];

type QuarksView = THREE.Object3D & { type: string; batches: (THREE.Mesh & { systems: Set<unknown> })[] };
/** Every quarks batched renderer under `root`. */
const quarksRenderers = (root: THREE.Object3D): QuarksView[] => {
  const out: QuarksView[] = [];
  root.traverse((o) => {
    if ((o as QuarksView).type === 'BatchedRenderer') out.push(o as QuarksView);
  });
  return out;
};
const batchesIn = (root: THREE.Object3D) => quarksRenderers(root).reduce((n, r) => n + r.batches.length, 0);
const drawing = (root: THREE.Object3D) =>
  quarksRenderers(root).reduce((n, r) => n + r.batches.reduce((m, b) => m + b.systems.size, 0), 0);

describe('shared batching', () => {
  for (const [name, renderer] of [['WebGLRenderer', webgl], ['WebGPURenderer', webgpu]] as const) {
    it(`100 plays draw in one quarks renderer with the batches of one play (${name})`, () => {
      const one = new THREE.Scene();
      const fx1 = createFx({ scene: one, renderer });
      fx1.play('beam/pillar', { at: [0, 0, 0] });
      fx1.update(DT);
      const perPlay = batchesIn(one);
      expect(perPlay).toBeGreaterThan(1);

      const scene = new THREE.Scene();
      const fx = createFx({ scene, renderer });
      for (let i = 0; i < 100; i++) fx.play('beam/pillar', { at: [i * 0.1, 0, 0] });
      fx.update(DT);
      expect(quarksRenderers(scene)).toHaveLength(1);
      expect(batchesIn(scene)).toBe(perPlay);
    });
  }

  it('a finished (pooled) play leaves the batches; a reused one draws again; dispose removes the renderer', () => {
    const scene = new THREE.Scene();
    const fx: Fx = createFx({ scene, renderer: webgl });
    fx.play('beam/pillar', { at: [0, 0, 0] });
    fx.update(DT);
    const systems = drawing(scene);
    expect(systems).toBeGreaterThan(0);
    for (let i = 0; i < 600 && drawing(scene) > 0; i++) fx.update(DT);
    expect(drawing(scene)).toBe(0); // pooled: out of the scene, out of the batches
    fx.play('beam/pillar', { at: [1, 0, 0] });
    fx.update(DT);
    expect(drawing(scene)).toBe(systems);
    fx.dispose();
    expect(quarksRenderers(scene)).toHaveLength(0);
  });

  it('one play in a shared batch simulates exactly like one with its own batches (seeded random order)', () => {
    const fxir = structuredClone(vector) as unknown as Fxir;
    // Procedural textures are a module-wide cache and three draws Math.random for a texture's uuid when it is built, so
    // only the first play would draw them. Build them up front: the two runs must differ only in batching, not in which
    // play came first or which earlier test (beam/pillar) happened to build the same texture.
    for (const em of fxir.emitters) if (typeof em.render.texture === 'string') getTexture(em.render.texture as TextureName);
    const runOnce = (shared: boolean) => {
      Math.random = seeded(7);
      const scene = new THREE.Scene();
      const batch = shared ? new FxBatch('glsl') : undefined;
      if (batch) scene.add(batch.object);
      const inst = playFx(fxir, { from: [-2, 1, 0], to: [2, 1, 0], batch });
      scene.add(inst.object);
      const trace: number[] = [];
      for (let i = 0; i < 120; i++) {
        inst.step(DT);
        batch?.flush();
        for (const s of (inst as unknown as { systems: { particleNum: number; particles: { position: THREE.Vector3 }[] }[] }).systems)
          for (let j = 0; j < s.particleNum; j++) trace.push(...s.particles[j]!.position.toArray());
      }
      trace.push(Math.random());
      return trace;
    };
    const own = runOnce(false);
    expect(own.length).toBeGreaterThan(100);
    expect(runOnce(true)).toEqual(own);
  });

  it('a disposed play leaves the shared batch; the other keeps drawing', () => {
    Math.random = seeded(1);
    const scene = new THREE.Scene();
    const batch = new FxBatch('glsl');
    scene.add(batch.object);
    const a = playFx(beam as unknown as Fxir, { from: [0, 0, 0], to: [0, 0, 0], batch });
    const b = playFx(beam as unknown as Fxir, { from: [1, 0, 0], to: [1, 0, 0], batch });
    scene.add(a.object, b.object);
    a.step(DT);
    b.step(DT);
    batch.flush();
    expect(quarksRenderers(scene)).toHaveLength(1); // no own renderer inside either play
    const before = batch.batchCount;
    b.dispose();
    batch.flush();
    expect(batch.batchCount).toBe(before);
    a.step(DT);
    batch.flush();
    expect(drawing(scene)).toBe((a as unknown as { systems: unknown[] }).systems.length);
  });
});

describe('lane update', () => {
  it('steps each system once per step, its first included', () => {
    // quarks re-registers a system with its renderer on its first update (neededToUpdateRender). A Set/Map forEach
    // visits the re-added entry again, so the first step used to advance every system twice (coin ring 2 dt old).
    const fx = structuredClone(beam) as unknown as Fxir;
    const scene = new THREE.Scene();
    const inst = playFx(fx, { from: [0, 0, 0], to: [2, 0, 0] });
    scene.add(inst.object);
    const systems = (inst as unknown as { systems: { particleNum: number; particles: { age: number }[] }[] }).systems;
    for (let step = 1; step <= 3; step++) {
      inst.step(DT);
      const ages = systems.flatMap((s) => s.particles.slice(0, s.particleNum).map((p) => p.age));
      expect(ages.length).toBeGreaterThan(0);
      for (const a of ages) expect(a).toBeCloseTo(step * DT, 9);
    }
  });
});
