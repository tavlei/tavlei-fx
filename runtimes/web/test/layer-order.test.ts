import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { drawSequence, type Emitter, type Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/layer-order.json';

type Case = (typeof vector.cases)[number];
type Batch = THREE.Object3D & { systems: Set<unknown> };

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
 * Emitter ids in the order WebGLRenderer draws the play's transparent batches: by `renderOrder`, then (one camera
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
  batches.sort((a, b) => a.renderOrder - b.renderOrder || a.id - b.id);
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

/** Every library effect (default element): drawSequence (what Unity sorts by) is the order quarks draws its batches in.
 * Refraction layers are left out: they draw after their order (renderOrder + 1, material-hook.ts). */
describe('layer order of the library effects', () => {
  const root = fileURLToPath(new URL('../../../effects', import.meta.url));
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.fx.json')).sort();
  for (const f of files)
    it(f.split('\\').join('/'), () => {
      const fx = JSON.parse(readFileSync(join(root, f), 'utf8')) as Fxir;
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
      batches.sort((a, b) => a.renderOrder - b.renderOrder || a.id - b.id);
      const refracts = new Set(fx.emitters.filter((e) => {
        const m = e.render.material ? fx.materials?.[e.render.material] : undefined;
        return m?.nodes.some((n) => n.node === 'refraction') ?? false;
      }).map((e) => e.id));
      const web = batches.flatMap((b) => [...b.systems].map((s) => fx.emitters[systems.indexOf(s)]?.id ?? '?')).filter((id) => !refracts.has(id));
      const want = drawSequence(fx.emitters).filter((id) => web.includes(id));
      expect(web).toEqual(want);
    });
});
