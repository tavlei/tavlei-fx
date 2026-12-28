import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import {
  anchorPosition,
  notFound,
  stopEmitters,
  stopFade,
  stopParticle,
  rampFor,
  tintGradient,
  tintMaterials,
  tintsEmitterGradient,
  type ElementRamp,
  type FxEvent,
  type Fxir,
  type Gradient,
  type Vec3,
} from '@tavlei-fx/spec';
import { evalCurve } from './modules/values';
import { toQuarksConfig } from './quarks-map';
import { FxBatch, type Lane } from './batch';
import { setMaterialTime } from './material';
import { getTextures, touchTextures } from './textures';
import { ClockDriver } from './clock-driver';
import { subDuration, wireSubEmitters } from './modules/sub-emitters';
import { capParticles } from './modules/max-particles';
import { spreadSpawns } from './modules/spawn-spread';
import { createLights, updateLights, type FxLight } from './modules/lights';
import { palettes as defaultPalettes } from './generated/palettes';

/** A fixed point, or an Object3D whose world position is read (see `playFx`). */
export type Target = Vec3 | THREE.Object3D;

/**
 * `element`: a key of `fx.elements`, else any taxonomy element (tint fallback onto its ramp); default
 * `fx.defaultElement`. `palettes`: element ramps (default: the generated taxonomy palettes). `kind`: material path of
 * the renderer that draws the effect ('glsl' = classic WebGLRenderer, default; 'tsl' = WebGPURenderer); pick it with
 * `rendererKind(renderer)`. `batch`: draw in a shared `FxBatch` (many plays, one set of batches; its `kind` wins);
 * the caller adds `batch.object` to the scene and calls `batch.flush()` once per frame after stepping. Without it the
 * play owns its batches (inside `object`) and fills them in `step`.
 */
export type PlayOptions = {
  element?: string;
  from: Target;
  to: Target;
  seed?: number;
  palettes?: Record<string, ElementRamp>;
  kind?: 'glsl' | 'tsl';
  batch?: FxBatch;
};

export interface FxInstance {
  readonly object: THREE.Object3D;
  /** Seconds stepped since play (keeps counting through loop wraps). */
  readonly time: number;
  readonly done: boolean;
  /** Advances anchors to their position at the step's start time, then the particles (stepping protocol). Returns the
   * events of this step (also dispatched to listeners); the first step also returns the start events. */
  step(dt: number): FxEvent[];
  on(kind: FxEvent['kind'], cb: (e: FxEvent) => void): FxInstance;
  /** Fires once, when the impact phase starts. */
  onHit(cb: () => void): FxInstance;
  /** loop/compound: jump to the outro (done after it); live loop particles finish their life within the outro (shared
   * stop rule). one_shot, and a second stop: no-op. */
  stop(): void;
  /** compound: restart the proc phase and its emitters. Otherwise a no-op. */
  proc(): void;
  /** Effect lights, already parented to their anchors. */
  lights(): THREE.PointLight[];
  /** Plays the same effect and element again from the start, with new targets, reusing this instance (pooling). */
  reset(from: Target, to: Target): void;
  /** Frees the particle systems and takes the object out of its parent. The instance is unusable afterwards. */
  dispose(): void;
}

const UP = new THREE.Vector3(0, 1, 0);
const DEG = Math.PI / 180;
const ANCHORS = ['source', 'projectile', 'target'] as const;

/**
 * Plays an effect. Object3D targets: `to` is read every step for `homing` (and for motion `none`); `straight` and `arc`
 * freeze it at play time. `from` is read every step only for motion `none` (an effect on a unit follows it); a
 * travelling effect launches from where `from` was at play time. A target removed from its scene keeps its last
 * known position.
 */
export function playFx(fx: Fxir, opts: PlayOptions): FxInstance {
  const element = opts.element ?? fx.defaultElement;
  const pal = opts.palettes ?? defaultPalettes;
  const ramp = rampOrNull(pal, element, fx.style);
  // tint fallback (an element the effect does not define): authored material ramps follow the element too
  const materials = !fx.elements[element] && ramp ? tintMaterials(fx.materials, ramp) : fx.materials;
  return new Instance(fx, gradientsFor(fx, element, pal), ramp, materials, opts, opts.batch?.kind ?? opts.kind ?? 'glsl');
}

/** Emitter id → gradient. An element of the effect uses its overrides; any other taxonomy element tints every emitter's
 * base gradient onto its ramp (Decision 4); an unknown name is an error with suggestions. */
function gradientsFor(fx: Fxir, element: string, pal: Record<string, ElementRamp>): Record<string, Gradient> {
  const def = fx.elements[element];
  if (def) return Object.fromEntries(fx.emitters.map((e) => [e.id, def.gradients[e.id] ?? e.colorOverLifetime]));
  if (!(element in pal)) {
    const known = [...new Set([...Object.keys(pal), ...Object.keys(fx.elements)])].sort();
    throw new Error(notFound('element', element, known));
  }
  const ramp = rampFor(pal, element, fx.style);
  return Object.fromEntries(fx.emitters.map((e) => [e.id, tintsEmitterGradient(fx.materials, e.render.material) ? tintGradient(e.colorOverLifetime, ramp) : e.colorOverLifetime]));
}

function rampOrNull(pal: Record<string, ElementRamp>, element: string, style: string): string[] | null {
  return element in pal ? rampFor(pal, element, style) : null;
}

const isObject = (t: Target): t is THREE.Object3D => !Array.isArray(t);

function inScene(o: THREE.Object3D): boolean {
  while (o.parent) o = o.parent;
  return (o as THREE.Scene).isScene === true;
}

/** Reads a target's world position; once its Object3D leaves the scene, keeps the last position it read. */
class TargetReader {
  private last: Vec3;
  constructor(private target: Target, private live: boolean) {
    this.last = isObject(target) ? (target.getWorldPosition(new THREE.Vector3()).toArray() as Vec3) : [...target];
  }
  read(): Vec3 {
    const t = this.target;
    if (this.live && isObject(t) && inScene(t)) this.last = t.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
    return this.last;
  }
}

class Instance implements FxInstance {
  readonly object = new THREE.Group();
  private clock: ClockDriver;
  private moving: boolean;
  private listeners = new Map<FxEvent['kind'], ((e: FxEvent) => void)[]>();
  private anchors = {} as Record<(typeof ANCHORS)[number], THREE.Object3D>;
  /** The batches this play draws in: its own, or a shared one (`PlayOptions.batch`). */
  private batch: FxBatch;
  private own: boolean;
  private lane: Lane;
  private from: TargetReader;
  private to: TargetReader;
  private fxLights: FxLight[];
  private readonly localDeaths: ReturnType<typeof wireSubEmitters>;
  /** Phases whose emitters restart at the next step (a proc while the proc phase is active). */
  private restart = new Set<string>();
  /** One system per FXIR emitter, same order. */
  readonly systems: ParticleSystem[] = [];
  private entered: boolean[] = [];
  private readonly posed: number[] = [];

  constructor(
    private fx: Fxir,
    gradients: Record<string, Gradient>,
    ramp: string[] | null,
    materials: Fxir['materials'],
    opts: PlayOptions,
    private kind: 'glsl' | 'tsl',
  ) {
    // Creation order matters for determinism: three draws Math.random for every uuid (stage 0 sheets are pinned).
    // (a shared batch was made by the caller before this play: the same draw order as an own one made here)
    this.own = !opts.batch;
    this.batch = opts.batch ?? new FxBatch(kind);
    this.clock = new ClockDriver(fx);
    this.moving = fx.motion.kind !== 'none';
    this.from = new TargetReader(opts.from, !this.moving);
    this.to = new TargetReader(opts.to, fx.motion.kind === 'homing' || !this.moving);
    this.object.name = `fx:${fx.id}`;
    if (this.own) this.object.add(this.batch.object);
    this.lane = this.batch.lane(this.object);
    for (const a of ANCHORS) {
      const o = new THREE.Object3D();
      o.name = `anchor:${a}`;
      this.object.add(o);
      this.anchors[a] = o;
    }
    this.placeAnchors(this.clock.t);
    touchTextures(fx.emitters.map((e) => e.render.texture));
    const textures = getTextures();
    fx.emitters.forEach((em, i) => {
      const onMeshFile = (g: THREE.BufferGeometry) => (this.systems[i]!.instancingGeometry = g);
      const params = toQuarksConfig(em, gradients[em.id] ?? em.colorOverLifetime, textures, {
        onMeshFile,
        kind,
        materials,
        elementRamp: ramp,
      });
      const phase = fx.phases.find((p) => p.name === em.phase);
      params.duration = em.sub ? subDuration(em) : phase ? Math.max(phase.end - phase.start, 1e-6) : fx.duration;
      params.onlyUsedByOther = true; // emits only inside its phase window (sub emitters: only through the parent)
      const sys = new ParticleSystem(params);
      capParticles(sys, em.maxParticles);
      spreadSpawns(sys);
      this.anchors[em.anchor].add(sys.emitter);
      this.lane.addSystem(sys);
      this.systems.push(sys);
      this.entered.push(false);
      if (em.aim || em.rotation3dOverPhase || em.offsetOverPhase) this.posed.push(i);
    });
    this.localDeaths = wireSubEmitters(fx, this.systems);
    this.fxLights = createLights(fx, this.anchors, ramp);
    this.placeEmitters();
    this.batch.patch();
  }

  get time(): number {
    return this.clock.elapsed;
  }

  get done(): boolean {
    return this.clock.done;
  }

  on(kind: FxEvent['kind'], cb: (e: FxEvent) => void): FxInstance {
    this.listeners.set(kind, [...(this.listeners.get(kind) ?? []), cb]);
    return this;
  }

  onHit(cb: () => void): FxInstance {
    return this.on('hit', () => cb());
  }

  stop(): void {
    if (!this.clock.stop()) return;
    // shared stop rule (spec/src/semantics/stop.ts): live loop particles finish their life within the outro
    const fade = stopFade(this.fx);
    const ids = new Set(stopEmitters(this.fx));
    this.fx.emitters.forEach((em, i) => {
      if (!ids.has(em.id)) return;
      const sys = this.systems[i]!;
      for (let j = 0; j < sys.particleNum; j++) {
        const p = sys.particles[j]!;
        const r = stopParticle(p.age, p.life, fade);
        p.age = r.age;
        p.life = r.life;
      }
    });
  }

  reset(from: Target, to: Target): void {
    this.clock = new ClockDriver(this.fx);
    this.from = new TargetReader(from, !this.moving);
    this.to = new TargetReader(to, this.fx.motion.kind === 'homing' || !this.moving);
    this.listeners.clear();
    this.restart.clear();
    this.entered.fill(false);
    this.systems.forEach((sys) => {
      sys.restart();
      sys.onlyUsedByOther = true;
      sys.emitter.rotation.y = 0;
    });
    updateLights(this.fxLights, () => null);
    this.placeAnchors(this.clock.t);
    this.placeEmitters();
  }

  dispose(): void {
    for (const sys of this.systems) sys.dispose();
    this.batch.release(this.lane);
    this.object.removeFromParent();
  }

  proc(): void {
    if (this.clock.proc()) this.restart.add('proc');
  }

  lights(): THREE.PointLight[] {
    return this.fxLights.map((l) => l.light);
  }

  private placeAnchors(t: number): void {
    const from = this.from.read();
    const to = this.to.read();
    for (const a of ANCHORS) this.anchors[a].position.fromArray(anchorPosition(this.fx, a, from, to, t));
  }

  /** Apply the offset and spin in the frame where +X points along the optional aim heading. */
  private placeEmitters(): void {
    if (!this.posed.length) return;
    const from = this.from.read();
    const to = this.to.read();
    const dx = to[0] - from[0];
    const dz = to[2] - from[2];
    const horizontalSq = dx * dx + dz * dz;
    const yaw = horizontalSq >= 1e-18 ? Math.atan2(-dz, dx) : 0;
    for (const i of this.posed) {
      const em = this.fx.emitters[i]!;
      const angles = em.rotation3dOverPhase;
      const offset = em.offsetOverPhase;
      if (!angles && !offset) {
        // Legacy aim holds the last bearing below a microunit.
        if (horizontalSq >= 1e-12) this.systems[i]!.emitter.rotation.y = yaw;
        continue;
      }
      // Recompute the absolute local pose before applying yaw. Accumulating
      // frame deltas would make a reset or a slow frame change the result.
      const u = this.clock.poseTime(em.phase!);
      const emitter = this.systems[i]!.emitter;
      if (offset) {
        emitter.position.set(evalCurve(offset[0], u), evalCurve(offset[1], u), evalCurve(offset[2], u));
        if (em.aim) emitter.position.applyAxisAngle(UP, yaw);
      }
      if (angles) {
        emitter.rotation.set(
          evalCurve(angles[0], u) * DEG, evalCurve(angles[1], u) * DEG, evalCurve(angles[2], u) * DEG, 'XYZ',
        );
      } else {
        emitter.rotation.set(0, 0, 0);
      }
      if (em.aim) emitter.rotateOnWorldAxis(UP, yaw);
    }
  }

  step(dt: number): FxEvent[] {
    this.placeAnchors(this.clock.t);
    this.placeEmitters();
    this.object.updateMatrixWorld(true);
    this.localDeaths?.update();
    this.fx.emitters.forEach((em, i) => {
      const sys = this.systems[i]!;
      if (em.sub) return; // emits only through its parent
      const active = this.clock.active(em.phase);
      if (active && (!this.entered[i] || this.restart.has(em.phase!))) {
        sys.emissionState.time = 0;
        sys.emissionState.burstIndex = 0;
        // the path of this phase starts here (spawn-spread.ts): not back to where the emitter last emitted
        (sys.emissionState as { previousWorldPos?: THREE.Vector3 }).previousWorldPos = undefined;
      }
      this.entered[i] = active;
      sys.onlyUsedByOther = !active;
    });
    this.restart.clear();
    // quarks removes systems that are not in a Scene, so particles only advance once the object is added to one
    if (inScene(this.object)) {
      this.lane.attach();
      this.lane.update(dt);
      if (this.own) this.batch.flush(); // a shared batch is flushed once per frame by its owner
    }
    const events = this.clock.advance(dt);
    for (const sys of this.systems) setMaterialTime(sys.material, this.clock.elapsed); // drawn after this step
    updateLights(this.fxLights, (p) => this.clock.progress(p));
    for (const e of events) for (const cb of this.listeners.get(e.kind) ?? []) cb(e);
    return events;
  }
}
