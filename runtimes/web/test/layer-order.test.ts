import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { preloadMeshes } from '../src/modules/mesh';
import { drawSequence, type Emitter, type Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/layer-order.json';

type Case = (typeof vector.cases)[number];
type Batch = THREE.Object3D & { systems: Set<unknown>; material: THREE.Material };

// WebGLRenderer partitions by the actual batch material before sorting each
// pass. A low-order transparent ring still draws after a high-order solid.
function byPass(a: Batch, b: Batch): number {
  return Number(a.material.transparent) - Number(b.material.transparent) ||
    a.renderOrder - b.renderOrder || a.id - b.id;
}

/** The vector case as an effect: the semantics effect's emitter once per layer, with its texture, blend, mode and order. */
function effectOf(c: Case): Fxir {
  const fx = structuredClone(effect) as unknown as Fxir;
  const base = fx.emitters[0]!;
  fx.emitters = c.emitters.map((l) => {
    const em: Emitter = structuredClone(base);
    em.id = l.id;
    em.render = { ...em.render, texture: l.texture as Emitter['render']['texture'], blend: l.blend as Emitter['render']['blend'] };
    const mode = (l as { mode?: Emitter['render']['mode'] }).mode;
    if (mode !== undefined) em.render.mode = mode;
    const order = (l as { order?: number }).order;
    if (order !== undefined) em.render.order = order;
    return em;
  });
  fx.elements = { fire: { gradients: {} } };
  return fx;
}

/**
 * Emitter ids in render order within a pass. Sort by `renderOrder`, then (one camera
 * distance: all batches sit at the play's root) by object id, i.e. creation order (three.js `reversePainterSortStable`).
 * Systems inside one batch draw together, in the order they joined it.
 */
function webSequence(c: Case): string[] {
  const fx = effectOf(c);
  const inst = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0] });
  for (let i = 0; i < 30; i++) inst.step(1 / 60); // into "travel": every system has emitted and sits in its batch
  const batches: Batch[] = [];
  inst.object.traverse((o) => {
    if ((o as Batch).systems instanceof Set) batches.push(o as Batch);
  });
  batches.sort(byPass);
  // the play's systems, in emitter order (Instance keeps them privately)
  const systems = (inst as unknown as { systems: unknown[] }).systems;
  return batches.flatMap((b) => [...b.systems].map((s) => fx.emitters[systems.indexOf(s)]?.id ?? '?'));
}

describe('layer order vector (spec/test-vectors/layer-order.json)', () => {
  for (const c of vector.cases)
    it(c.name, () => {
      expect(webSequence(c)).toEqual(c.sequence);
    });
});

describe('repeated solid parts', () => {
  for (const kind of ['glsl', 'tsl'] as const)
    it('batches equal opaque file meshes and preserves transparent order in ' + kind, async () => {
      const fx = effectOf(vector.cases[0]!);
      const base = fx.emitters[0]!;
      function piece(id: string, file: string, options: Partial<Emitter['render']> = {}): Emitter {
        return {
          ...structuredClone(base), id,
          render: { ...base.render, mode: 'mesh', blend: 'opaque', mesh: { file }, ...options },
        };
      }
      const wing = 'meshes/wing-' + kind + '.mesh.json';
      fx.emitters = [
        piece('left', wing),
        piece('other', 'meshes/body-' + kind + '.mesh.json'),
        piece('veil', wing, { blend: 'alpha' }),
        piece('inside', wing, { cull: 'front' }),
        piece('right', wing, { cull: 'back' }),
        piece('mist', wing, { blend: 'alpha' }),
        piece('ink', wing, { texture: 'ring' }),
        piece('far', wing, { order: 1 }),
      ];
      const expected = ['left', 'right', 'other', 'inside', 'ink', 'far', 'veil', 'mist'];
      expect(drawSequence(fx.emitters)).toEqual(expected);
      const fetch = vi.fn(async () => Response.json({
        positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], indices: [0, 1, 2],
        normals: [0, 0, 1, 0, 0, 1, 0, 0, 1], uvs: [0, 0, 1, 0, 0, 1],
      }));
      vi.stubGlobal('fetch', fetch);
      try { await preloadMeshes(fx); }
      finally { vi.unstubAllGlobals(); }
      expect(fetch).toHaveBeenCalledTimes(2);
      const inst = playFx(fx, { kind, from: [0, 1, 0], to: [0, 1, 0] });
      try {
        const systems = (inst as unknown as { systems: unknown[] }).systems;
        for (let tick = 0; tick < 30; tick++) inst.step(1 / 60);
        const batches: Batch[] = [];
        inst.object.traverse(o => {
          if ((o as Batch).systems instanceof Set && (o as Batch).systems.size) batches.push(o as Batch);
        });
        batches.sort(byPass);
        expect(batches.map(b => b.systems.size)).toEqual([2, 1, 1, 1, 1, 1, 1]);
        expect(batches.flatMap(b => [...b.systems].map(s => fx.emitters[systems.indexOf(s)]!.id))).toEqual(expected);
      } finally { inst.dispose(); }
    });
});

/** Every library effect (default element): drawSequence (what Unity sorts by) is the order quarks draws its batches in.
 * Refraction layers are left out: they draw after their order (renderOrder + 1, material-hook.ts). */
describe('layer order of the library effects', () => {
  const root = fileURLToPath(new URL('../../../effects', import.meta.url));
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.fx.json')).sort();
  for (const f of files)
    it(f.split('\\').join('/'), async () => {
      const fx = JSON.parse(readFileSync(join(root, f), 'utf8')) as Fxir;
      if (fx.emitters.some(e => e.render.mesh && 'file' in e.render.mesh)) {
        // Use the checked-in geometry even when the Node runner has no web server.
        const resolve = vi.spyOn(THREE.DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
          const file = new URL(url).pathname.split('/meshes/').at(-1)!;
          if (!/^([\w-]+\/)*[\w-]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
          return 'data:application/json;base64,' + readFileSync(join(root, '..', 'meshes', file)).toString('base64');
        });
        try { await preloadMeshes(fx); }
        finally { resolve.mockRestore(); }
      }
      const inst = playFx(fx, { from: [-1, 1, 0], to: [1, 1, 0] });
      const systems = (inst as unknown as { systems: unknown[] }).systems;
      const batches: Batch[] = [];
      let seen = new Set<unknown>();
      for (let i = 0; i < 240 && seen.size < systems.length; i++) {
        inst.step(1 / 60);
        batches.length = 0;
        inst.object.traverse((o) => {
          if ((o as Batch).systems instanceof Set) batches.push(o as Batch);
        });
        seen = new Set(batches.flatMap((b) => [...b.systems]));
      }
      batches.sort(byPass);
      const refracts = new Set(fx.emitters.filter((e) => {
        const m = e.render.material ? fx.materials?.[e.render.material] : undefined;
        return m?.nodes.some((n) => n.node === 'refraction') ?? false;
      }).map((e) => e.id));
      const web = batches.flatMap((b) => [...b.systems].map((s) => fx.emitters[systems.indexOf(s)]?.id ?? '?')).filter((id) => !refracts.has(id));
      const want = drawSequence(fx.emitters).filter((id) => web.includes(id));
      inst.dispose();
      expect(web).toEqual(want);
    });
});
