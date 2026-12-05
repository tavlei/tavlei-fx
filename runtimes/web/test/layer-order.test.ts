import { describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/layer-order.json';

type Case = (typeof vector.cases)[number];
type Batch = THREE.Object3D & { systems: Set<unknown> };

/** The vector case as an effect: the semantics effect's emitter once per layer, with its texture, blend and order. */
function effectOf(c: Case): Fxir {
  const fx = structuredClone(effect) as unknown as Fxir;
  const base = fx.emitters[0]!;
  fx.emitters = c.emitters.map((l) => {
    const em: Emitter = structuredClone(base);
    em.id = l.id;
    em.render = { ...em.render, texture: l.texture as Emitter['render']['texture'], blend: l.blend as Emitter['render']['blend'] };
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
