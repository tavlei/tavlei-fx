// Shared particle batching: one three.quarks batched renderer draws the systems of many plays. quarks groups systems
// with equal render settings (same material class, texture, blend, mode) into one batch, so N plays of one effect draw
// as many batches as one play, instead of N times that (one renderer per play: N times the draw calls, the per-frame
// buffer uploads and the node/shader builds).
import type * as THREE from 'three';
import { BatchedRenderer, type BaseBatchedRenderer, type ParticleSystem } from 'three.quarks';
import { WebGPUBatchedRenderer } from 'three.quarks/webgpu';
import { patchBatches } from './quarks-patch';
import { hookBatches } from './material-hook';

type Quarks = BaseBatchedRenderer & { batches: { update(): void }[] };
// quarks internals the lane drives (`_renderer` is set by the renderer, `update` is quarks-private)
type Owned = { _renderer: unknown; update(dt: number): void };

function inScene(o: THREE.Object3D): boolean {
  while (o.parent) o = o.parent;
  return (o as THREE.Scene).isScene === true;
}

/**
 * The particle systems of one play inside a batch. quarks calls `_renderer.updateSystem` on a system whose render
 * settings changed (it is taken out of its batch and put back, at the end); the lane mirrors that in its own update
 * order, so a play steps its systems in exactly the order its own renderer would (pinned renders: every system update
 * draws random numbers).
 */
export class Lane {
  private order = new Set<ParticleSystem>();
  private attached = true;

  constructor(private batch: FxBatch, readonly root: THREE.Object3D) {}

  addSystem(s: ParticleSystem): void {
    if (this.attached) this.batch.renderer.addSystem(s);
    (s as unknown as Owned)._renderer = this;
    this.order.add(s);
  }

  deleteSystem(s: ParticleSystem): void {
    if (this.attached) this.batch.renderer.deleteSystem(s);
    this.order.delete(s);
  }

  updateSystem(s: ParticleSystem): void {
    this.deleteSystem(s);
    this.addSystem(s);
  }

  /**
   * Steps every system once, in quarks' own order (without the batch buffers: `FxBatch.flush` fills those). A system
   * re-registers itself on its first update (`updateSystem`: out of the set, back in at the end); iterating the live set
   * would visit it again, so a new system advanced twice in its first step (quarks' own `BatchedRenderer.update` does
   * that with its Map). The snapshot keeps one update per step; the re-registered order holds from the next step.
   */
  update(dt: number): void {
    for (const s of [...this.order]) (s as unknown as Owned).update(dt);
  }

  get isAttached(): boolean {
    return this.attached;
  }

  /** Puts the systems back into the batches (they draw again). */
  attach(): void {
    if (this.attached) return;
    this.attached = true;
    for (const s of this.order) {
      this.batch.renderer.addSystem(s);
      (s as unknown as Owned)._renderer = this;
    }
  }

  /** Takes the systems out of the batches (a play out of the scene, e.g. pooled, draws nothing). */
  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    for (const s of this.order) this.batch.renderer.deleteSystem(s);
  }
}

/**
 * One quarks batched renderer for many plays (`playFx(fx, { batch })`). Add `object` to the scene once; after stepping
 * the plays of a frame, call `flush()` once, before rendering. `createFx` does both itself.
 */
export class FxBatch {
  /** The quarks renderer; it holds the batch meshes. Add it to the scene the plays draw in. */
  readonly object: THREE.Object3D;
  readonly renderer: Quarks;
  private lanes = new Set<Lane>();

  constructor(readonly kind: 'glsl' | 'tsl') {
    // WebGPU batches in linear colour: the same FXIR render semantics as the patched GLSL shaders (quarks-patch.ts)
    const r = kind === 'tsl' ? new WebGPUBatchedRenderer({ colorSpaceMode: 'linear' }) : new BatchedRenderer();
    this.renderer = r as unknown as Quarks;
    this.object = r;
  }

  /** A lane for one play whose systems hang under `root`. */
  lane(root: THREE.Object3D): Lane {
    const l = new Lane(this, root);
    this.lanes.add(l);
    return l;
  }

  release(l: Lane): void {
    l.detach();
    this.lanes.delete(l);
  }

  /** Batch materials: FXIR render semantics and the tavlei-fx material hooks (new batches appear as systems join). */
  patch(): void {
    if (this.kind === 'glsl') patchBatches(this.renderer as unknown as BatchedRenderer);
    hookBatches(this.renderer);
  }

  /** Fills the batch buffers from the systems' particles; plays no longer in a scene leave their batches first. */
  flush(): void {
    for (const l of this.lanes) if (l.isAttached && !inScene(l.root)) l.detach();
    for (const b of this.renderer.batches) b.update();
    this.patch(); // quarks may rebuild batches when systems re-register
  }

  /** Batches (draw calls) the renderer holds. */
  get batchCount(): number {
    return this.renderer.batches.length;
  }
}
