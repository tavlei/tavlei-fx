// Public API: `createFx` plays effects from a registry into a three.js scene. It wraps `playFx` (one instance per play)
// with pooling, status overlays, loops, camera shake and hitstop. The material path (GLSL or TSL) follows the renderer.
import * as THREE from 'three';
import { applyStatus, notFound, shakeOffset, type FxEvent, type Fxir, type PhaseName, type Shake, type Vec3 } from '@tavlei-fx/spec';
import { playFx, type FxInstance, type Target } from './effect';
import { Pool } from './pool';
import { FxBatch } from './batch';
import { defaultRegistry, type FxRegistry } from './registry';
import { rendererKind, type FxRenderer } from './renderer';
import type { EffectId, Element, Style } from './generated/ids';

export { createRegistry, type FxRegistry } from './registry';
export type { EffectId, Element, Style };
export type EffectRef = EffectId | `${EffectId}:${Element}`;

export type FxHitEvent = { position: Vec3; id: EffectId; element: string };

export interface FxPlay {
  /** Fires once, when the impact phase starts (also when the target was removed mid-flight). */
  onHit(cb: (e: FxHitEvent) => void): FxPlay;
  /** Fires every time `phase` is entered. */
  on(phase: PhaseName, cb: () => void): FxPlay;
  onDone(cb: () => void): FxPlay;
  /** loop/compound effects: jump to the outro. A one-shot ignores it; a second call is a no-op. */
  stop(): void;
  readonly done: boolean;
}
export interface FxLoop {
  /** Replay a compound burst, such as a shield hit. Ignored for plain loops and after stop(). */
  proc(): void;
  stop(): void;
  readonly done: boolean;
}
export interface FxStatus {
  remove(): void;
  readonly remaining: number;
}

export interface Fx {
  play(id: EffectRef, o: { from?: Target; to?: Target; at?: Target; element?: Element; style?: Style; seed?: number }): FxPlay;
  loop(id: EffectRef, at: Target, o?: { element?: Element; style?: Style }): FxLoop;
  status(target: THREE.Object3D, id: EffectRef, o: { seconds: number; element?: Element; style?: Style }): FxStatus;
  /** Steps every live effect, shake and status by `dt` seconds. Call it every frame. */
  update(dt: number): void;
  onHitstop: ((seconds: number) => void) | null;
  /** The camera that shakes on a `feel.shake` (null: no shake). */
  shakeCamera: THREE.Camera | null;
  dispose(): void;
}

export type FxOptions = {
  scene: THREE.Object3D;
  renderer: FxRenderer;
  camera?: THREE.Camera;
  style?: Style;
  registry?: FxRegistry;
};


const rootOf = (o: THREE.Object3D): THREE.Object3D => {
  while (o.parent) o = o.parent;
  return o;
};

/** Callbacks and state of one play, loop or status overlay. */
class Live {
  hit: ((e: FxHitEvent) => void)[] = [];
  phase: [PhaseName, () => void][] = [];
  done: (() => void)[] = [];
  finished = false;
  constructor(readonly inst: FxInstance, readonly key: string, readonly id: string, readonly element: string) {}
}

type StatusEntry = { live: Live; remaining: number; stopped: boolean; target: THREE.Object3D; handle: FxStatus };
type ActiveShake = { def: Shake; seed: number; t: number };

class FxImpl implements Fx {
  onHitstop: ((seconds: number) => void) | null = null;
  shakeCamera: THREE.Camera | null = null;
  /** Idle finished instances, per `id/style/element`. Not part of the public interface (tests read it). */
  readonly pool = new Pool<FxInstance>();
  private lives: Live[] = [];
  private handles = new WeakMap<Live, FxPlay>();
  private statuses = new Map<THREE.Object3D, Map<string, StatusEntry>>();
  private shakes: ActiveShake[] = [];
  private applied = new THREE.Vector3();
  private disposed = false;
  private kind: 'glsl' | 'tsl';
  private registry: FxRegistry;
  private style: string | undefined;
  /** One set of particle batches for every play (made at the first play, so an unused `createFx` draws no uuid). */
  private batch: FxBatch | null = null;

  constructor(private o: FxOptions, registry: FxRegistry) {
    this.kind = rendererKind(o.renderer);
    this.registry = registry;
    this.style = o.style;
  }

  play(ref: EffectRef, o: Parameters<Fx['play']>[1]): FxPlay {
    const hasAt = o.at !== undefined;
    if (!hasAt && (o.from === undefined || o.to === undefined)) throw new Error('play needs { at } or { from, to }\nPass the position of the effect, or where it starts and where it ends.');
    const from = hasAt ? o.at! : o.from!;
    const to = hasAt ? o.at! : o.to!;
    return this.handle(this.start(ref, from, to, o));
  }

  private handle(live: Live): FxPlay {
    // Chained calls return the same handle object: built once per Live.
    let h = this.handles.get(live);
    if (!h) {
      h = {
        onHit: (cb) => (live.hit.push(cb), h!),
        on: (phase, cb) => (live.phase.push([phase, cb]), h!),
        onDone: (cb) => (live.done.push(cb), h!),
        stop: () => {
          if (!live.finished) live.inst.stop();
        },
        get done() {
          return live.finished;
        },
      };
      this.handles.set(live, h);
    }
    return h;
  }
  loop(ref: EffectRef, at: Target, o: { element?: Element; style?: Style } = {}): FxLoop {
    const live = this.start(ref, at, at, o);
    let stopping = false;
    return {
      proc: () => {
        if (!stopping && !live.finished) live.inst.proc();
      },
      stop: () => {
        if (stopping || live.finished) return;
        stopping = true;
        live.inst.stop();
      },
      get done() {
        return live.finished;
      },
    };
  }

  status(target: THREE.Object3D, ref: EffectRef, o: { seconds: number; element?: Element; style?: Style }): FxStatus {
    const key = `${ref}|${o.element ?? ''}|${o.style ?? ''}`;
    const byKey = this.statuses.get(target) ?? new Map<string, StatusEntry>();
    this.statuses.set(target, byKey);
    const existing = byKey.get(key);
    if (existing && existing.remaining > 0 && !existing.live.finished) {
      existing.remaining = applyStatus({ remaining: existing.remaining }, o.seconds).s.remaining;
      existing.live.inst.proc();
      return existing.handle;
    }
    const live = this.start(ref, target, target, o);
    const entry: StatusEntry = {
      live,
      remaining: applyStatus(null, o.seconds).s.remaining,
      stopped: false,
      target,
      handle: {
        remove: () => this.endStatus(entry, false),
        get remaining() {
          return live.finished ? 0 : Math.max(0, entry.remaining);
        },
      },
    };
    byKey.set(key, entry);
    return entry.handle;
  }

  private endStatus(e: StatusEntry, silent: boolean): void {
    e.remaining = 0;
    if (e.live.finished) return;
    if (silent) this.finish(e.live, true);
    else if (!e.stopped) {
      e.stopped = true;
      e.live.inst.stop();
    }
  }

  /** Resolves the ref, takes a pooled instance or builds one, adds it to the scene and wires its events. */
  private start(ref: string, from: Target, to: Target, o: { element?: string; style?: string; seed?: number }): Live {
    const cut = ref.indexOf(':');
    const id = cut < 0 ? ref : ref.slice(0, cut);
    const refElement = cut < 0 ? undefined : ref.slice(cut + 1);
    if (refElement !== undefined && o.element !== undefined && refElement !== o.element)
      throw new Error(`conflicting elements: "${ref}" says "${refElement}", the element option says "${o.element}"\nUse one of them.`);
    const ids = this.registry.ids();
    if (!ids.includes(id)) throw new Error(notFound('effect', id, ids));
    const style = o.style ?? this.style ?? this.registry.defaultStyle(id)!;
    const fx = this.registry.get(id, style);
    if (!fx) throw new Error(notFound('style', style, this.registry.styles(id)));
    const element = refElement ?? o.element ?? fx.defaultElement;
    const key = `${id}/${style}/${element}`;
    if (!this.batch) {
      this.batch = new FxBatch(this.kind);
      this.o.scene.add(this.batch.object);
    }
    let inst = this.pool.take(key);
    if (inst) inst.reset(from, to);
    else inst = playFx(fx, { element, from, to, seed: o.seed, batch: this.batch });
    this.o.scene.add(inst.object);
    const live = new Live(inst, key, id, element);
    this.wire(live, fx, o.seed ?? fx.seed);
    this.batch.object.visible = true;
    this.lives.push(live);
    return live;
  }

  private wire(live: Live, fx: Fxir, seed: number): void {
    const { inst } = live;
    inst.on('hit', () => {
      const position = (inst.object.getObjectByName('anchor:target')?.getWorldPosition(new THREE.Vector3()).toArray() ?? [0, 0, 0]) as Vec3;
      for (const cb of live.hit) cb({ position, id: live.id as EffectId, element: live.element });
    });
    inst.on('phase', (e: FxEvent) => {
      if (e.kind !== 'phase') return;
      for (const [p, cb] of live.phase) if (p === e.phase) cb();
    });
    inst.on('hitstop', (e) => {
      if (e.kind === 'hitstop') this.onHitstop?.(e.seconds);
    });
    inst.on('shake', (e) => {
      const def = e.kind === 'shake' ? fx.feel?.shake?.[e.index] : undefined;
      if (def && e.kind === 'shake' && this.shakeCamera) this.shakes.push({ def, seed: seed + e.index, t: 0 });
    });
  }

  update(dt: number): void {
    if (this.disposed) return;
    this.undoShake();
    // statuses: count down; a status whose target left the scene ends silently
    const sceneRoot = rootOf(this.o.scene);
    for (const [target, byKey] of this.statuses) {
      const gone = rootOf(target) !== sceneRoot;
      for (const [k, e] of byKey) {
        if (e.live.finished) byKey.delete(k);
        else if (gone) this.endStatus(e, true);
        else if (!e.stopped) {
          e.remaining -= dt;
          if (e.remaining <= 0) this.endStatus(e, false);
        }
      }
      if (byKey.size === 0) this.statuses.delete(target);
    }
    for (const live of [...this.lives]) {
      if (live.finished) continue;
      live.inst.step(dt);
      if (live.inst.done) this.finish(live, false);
    }
    this.batch?.flush(); // once per frame, after every play stepped
    this.applyShake(dt);
  }

  /** The play ended: take it out of the scene and keep it for reuse (or free it past the cap). */
  private finish(live: Live, silent: boolean): void {
    if (live.finished) return;
    live.finished = true;
    this.lives.splice(this.lives.indexOf(live), 1);
    // Pooled mesh batches can still submit empty draws after their last play.
    if (!this.lives.length && this.batch) this.batch.object.visible = false;
    live.inst.object.removeFromParent();
    if (silent) live.inst.dispose();
    else {
      const spare = this.pool.put(live.key, live.inst);
      spare?.dispose();
    }
    if (!silent) for (const cb of live.done) cb();
  }

  private undoShake(): void {
    if (this.shakeCamera && this.applied.lengthSq() > 0) this.shakeCamera.position.sub(this.applied);
    this.applied.set(0, 0, 0);
  }

  private applyShake(dt: number): void {
    const cam = this.shakeCamera;
    this.shakes = this.shakes.filter((s) => s.t < s.def.seconds);
    if (!cam || this.shakes.length === 0) return;
    for (const s of this.shakes) {
      const [x, y, z] = shakeOffset(s.def, s.t, s.seed);
      this.applied.add(new THREE.Vector3(x, y, z));
      s.t += dt;
    }
    this.applied.applyQuaternion(cam.quaternion); // camera-local offset
    cam.position.add(this.applied);
  }

  dispose(): void {
    this.undoShake();
    this.shakes = [];
    for (const live of [...this.lives]) this.finish(live, true);
    for (const inst of this.pool.drain()) inst.dispose();
    this.batch?.object.removeFromParent();
    this.batch = null;
    this.statuses.clear();
    this.disposed = true;
  }
}

/** `renderer` may be a classic `WebGLRenderer` (GLSL materials) or a `WebGPURenderer` (TSL materials). */
export function createFx(o: FxOptions): Fx {
  return new FxImpl(o, o.registry ?? defaultRegistry());
}

/** Requires a supplied registry so bundlers can drop the built-in effect catalogue. */
export function createFxWithRegistry(o: FxOptions & { registry: FxRegistry }): Fx {
  return new FxImpl(o, o.registry);
}
