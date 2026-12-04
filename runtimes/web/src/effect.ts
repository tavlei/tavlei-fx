import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem, type BaseBatchedRenderer } from 'three.quarks';
import { anchorPosition, hitTime, type Fxir, type Vec3 } from '@tavlei-fx/spec';
import { toQuarksConfig } from './quarks-map';
import { patchBatches } from './quarks-patch';
import { WebGPUBatchedRenderer } from 'three.quarks/webgpu';
import { hookBatches } from './material-hook';
import { getTextures } from './textures';

/** `kind`: material path of the renderer that draws the effect ('glsl' = classic WebGLRenderer, default; 'tsl' =
 * WebGPURenderer); pick it with `rendererKind(renderer)`. */
export type PlayOptions = { element?: string; from: Vec3; to: Vec3; seed?: number; kind?: 'glsl' | 'tsl' };

export interface FxInstance {
  readonly object: THREE.Object3D;
  readonly time: number;
  readonly done: boolean;
  /** Advances anchors to their position at the step's start time, then the particles (stepping protocol). */
  step(dt: number): void;
  /** Fires once when time crosses hitTime(fx). */
  onHit(cb: () => void): FxInstance;
}

const ANCHORS = ['source', 'projectile', 'target'] as const;
const EPS = 1e-9;

export function playFx(fx: Fxir, opts: PlayOptions): FxInstance {
  const element = opts.element ?? fx.defaultElement;
  const def = fx.elements[element];
  if (!def) throw new Error(`element "${element}" not in effect; has: ${Object.keys(fx.elements).join(', ')}`);
  return new Instance(fx, def.gradients, opts.from, opts.to, opts.kind ?? 'glsl');
}

class Instance implements FxInstance {
  readonly object = new THREE.Group();
  time = 0;
  private hitAt: number;
  private hitFired = false;
  private hitCbs: (() => void)[] = [];
  private anchors = {} as Record<(typeof ANCHORS)[number], THREE.Object3D>;
  private renderer: BaseBatchedRenderer;
  /** One system per FXIR emitter, same order. */
  readonly systems: ParticleSystem[] = [];
  private entered: boolean[] = [];

  constructor(
    private fx: Fxir,
    gradients: Fxir['elements'][string]['gradients'],
    private from: Vec3,
    private to: Vec3,
    private kind: 'glsl' | 'tsl',
  ) {
    // WebGPU batches in linear colour: the same FXIR render semantics as the patched GLSL shaders (quarks-patch.ts)
    this.renderer = kind === 'tsl' ? new WebGPUBatchedRenderer({ colorSpaceMode: 'linear' }) : new BatchedRenderer();
    this.hitAt = hitTime(fx) ?? Infinity;
    this.object.name = `fx:${fx.id}`;
    this.object.add(this.renderer);
    for (const a of ANCHORS) {
      const o = new THREE.Object3D();
      o.name = `anchor:${a}`;
      this.object.add(o);
      this.anchors[a] = o;
    }
    this.placeAnchors(0);
    const textures = getTextures();
    for (const em of fx.emitters) {
      const params = toQuarksConfig(em, gradients[em.id] ?? em.colorOverLifetime, textures);
      const phase = fx.phases.find((p) => p.name === em.phase);
      params.duration = phase ? Math.max(phase.end - phase.start, 1e-6) : fx.duration;
      params.onlyUsedByOther = true; // emits only inside its phase window
      const sys = new ParticleSystem(params);
      this.anchors[em.anchor].add(sys.emitter);
      this.renderer.addSystem(sys);
      this.systems.push(sys);
      this.entered.push(false);
    }
    this.patch();
  }

  private patch(): void {
    if (this.kind === 'glsl') patchBatches(this.renderer as BatchedRenderer);
    hookBatches(this.renderer);
  }

  get done(): boolean {
    return this.time >= this.fx.duration - EPS;
  }

  onHit(cb: () => void): FxInstance {
    this.hitCbs.push(cb);
    return this;
  }

  private placeAnchors(t: number): void {
    for (const a of ANCHORS) this.anchors[a].position.fromArray(anchorPosition(this.fx, a, this.from, this.to, t));
  }

  private inScene(): boolean {
    let o: THREE.Object3D = this.object;
    while (o.parent) o = o.parent;
    return o.type === 'Scene';
  }

  step(dt: number): void {
    const t = this.time;
    this.placeAnchors(t);
    this.object.updateMatrixWorld(true);
    this.fx.emitters.forEach((em, i) => {
      const phase = this.fx.phases.find((p) => p.name === em.phase);
      const sys = this.systems[i]!;
      const active = phase ? t >= phase.start - EPS && t < phase.end - EPS : false;
      if (active && !this.entered[i]) {
        this.entered[i] = true;
        sys.emissionState.time = 0;
        sys.emissionState.burstIndex = 0;
      }
      if (!active) this.entered[i] = false;
      sys.onlyUsedByOther = !active;
    });
    // quarks removes systems that are not in a Scene, so particles only advance once the object is added to one
    if (this.inScene()) {
      this.renderer.update(dt);
      this.patch(); // quarks may rebuild batches when systems re-register
    }
    this.time = t + dt;
    if (!this.hitFired && this.time >= this.hitAt - EPS) {
      this.hitFired = true;
      for (const cb of this.hitCbs) cb();
    }
  }
}
