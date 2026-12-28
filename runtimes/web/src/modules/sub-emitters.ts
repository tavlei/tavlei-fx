// FXIR `subEmitters` → quarks EmitSubParticleSystem (birth / death). A sub emitter (`sub: true`) has no phase: it emits
// only through its parent (onlyUsedByOther), once per parent particle event.
import { Matrix4 } from 'three';
import {
  ColorOverLife,
  EmitSubParticleSystem,
  FrameOverLife,
  SizeOverLife,
  SubParticleEmitMode,
  type Behavior,
  type Particle,
  type ParticleSystem,
} from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';

/**
 * Seconds a sub emitter keeps emitting after each trigger. FXIR has no field for it. **Guess** (not set by the owner):
 * long enough for every burst (+ one 1/60 s step), or the longest particle lifetime when it also has a rate.
 */
export function subDuration(em: Emitter): number {
  const lastBurst = Math.max(0, ...em.bursts.map((b) => b.time));
  const life = typeof em.lifetime === 'number' ? em.lifetime : em.lifetime[1];
  return Math.max(lastBurst + 1 / 60, em.rate > 0 ? life : 0);
}

type Stamped = Particle & { fxSpawn?: number };
/** quarks' ParticleSystem as the batch sees it (the class the emitter field points to). */
type SubSystem = { particleNum: number; particles: Particle[]; behaviors: Behavior[] };

/** Behaviours that set what a particle looks like from its age alone (colour + alpha, size, flipbook frame). */
const looks = (b: Behavior) => b instanceof ColorOverLife || b instanceof SizeOverLife || b instanceof FrameOverLife;

/**
 * Gives freshly spawned sub particles their look at their age. quarks spawns a particle at its start colour (white ×
 * intensity, alpha 1) and start size, and its own update runs the over-life behaviours before drawing. A sub
 * emission spawns from the parent's update instead: when the sub system was already stepped this frame (it comes
 * before its parent in the update order), the batch drew the raw start values for one frame, a full white sprite.
 */
export function lookAtSpawn(sub: SubSystem, from: number): void {
  const bs = sub.behaviors.filter(looks);
  for (let i = from; i < sub.particleNum; i++) for (const b of bs) b.update(sub.particles[i]!, 0);
}
type Frame = NonNullable<Particle['parentMatrix']>;
type SubEmission = { particle?: Stamped; fxSpawn?: number; matrix: Frame };

/**
 * Quarks gives each burst a matrix at the carrier's death. It stays in world space once the carrier dies.
 * A local child in Unity stays under the parent's transform. Keep the death pose relative to that transform
 * and update the same matrix for pending bursts and live particles, even after the parent stops emitting.
 * Several particles can share a burst, and several parents can feed the same system.
 */
class LocalDeaths {
  private frames = new WeakMap<Frame, { parent: Matrix4; local: Matrix4 }>();
  private scratch = new Matrix4();
  readonly systems = new Set<ParticleSystem>();

  attach(frame: Frame, parent: Matrix4): void {
    const local = new Matrix4().fromArray(frame.elements).premultiply(this.scratch.copy(parent).invert());
    this.frames.set(frame, { parent, local });
  }

  place(frame: Frame): void {
    const pose = this.frames.get(frame);
    if (pose) this.scratch.multiplyMatrices(pose.parent, pose.local).toArray(frame.elements);
  }

  update(): void {
    for (const sys of this.systems) {
      for (let i = 0; i < sys.particleNum; ++i) {
        const frame = sys.particles[i]!.parentMatrix;
        if (frame) this.place(frame);
      }
    }
  }
}
let spawns = 0;

/**
 * EmitSubParticleSystem that lets go of its carrier once the carrier's particle object is reused. quarks keeps the
 * parent particle object in each sub emission and moves the emission to it every frame while `age < life`; a dead
 * particle's object goes back to the pool and the next spawn reuses it (age 0), so an emission still running (a later
 * burst, a rate, local-space sub particles riding its matrix) jumped to the new carrier. Every spawn now gets a stamp;
 * an emission follows its particle only while the stamp is the one it was triggered with, else it stays where its
 * carrier was last (Unity triggers from a copy of the dying particle: no such reuse).
 */
class OwnCarrierSubEmitter extends EmitSubParticleSystem {
  localDeath?: { frames: LocalDeaths; parent: Matrix4 };

  private get emissions(): SubEmission[] {
    return (this as unknown as { subEmissions: SubEmission[] }).subEmissions;
  }
  override initialize(particle: Particle): void {
    (particle as Stamped).fxSpawn = ++spawns;
  }
  override update(particle: Particle, delta: number): void {
    const subs = this.emissions;
    const n = subs.length;
    super.update(particle, delta);
    for (let i = n; i < subs.length; i++) {
      const s = subs[i]!;
      s.fxSpawn = (particle as Stamped).fxSpawn;
      if (this.localDeath) this.localDeath.frames.attach(s.matrix, this.localDeath.parent);
    }
  }
  override reset(): void {
    // A pooled play starts at its own location and time, with no outstanding bursts.
    this.emissions.length = 0;
  }
  override frameUpdate(delta: number): void {
    for (const s of this.emissions) {
      if (s.particle && s.particle.fxSpawn !== s.fxSpawn) s.particle = undefined;
      this.localDeath?.frames.place(s.matrix);
    }
    const sub = this.subParticleSystem?.system as unknown as SubSystem | undefined;
    const before = sub?.particleNum ?? 0;
    super.frameUpdate(delta);
    if (sub) lookAtSpawn(sub, before);
  }
}

/** Adds the sub-emitter behaviours; `systems` are in `fx.emitters` order. */
export function wireSubEmitters(fx: Fxir, systems: readonly ParticleSystem[]): LocalDeaths | undefined {
  let deaths: LocalDeaths | undefined;
  fx.emitters.forEach((em, i) => {
    for (const s of em.subEmitters ?? []) {
      const j = fx.emitters.findIndex((e) => e.id === s.emitter);
      if (j < 0) throw new Error(`emitter "${em.id}": sub emitter "${s.emitter}" not in effect\nFix the effect: npm run fx:build validates it`);
      const mode = s.trigger === 'birth' ? SubParticleEmitMode.Birth : SubParticleEmitMode.Death;
      const parent = systems[i]!;
      const child = systems[j]!;
      const behavior = new OwnCarrierSubEmitter(parent, false, child.emitter, mode);
      if (mode === SubParticleEmitMode.Death && !child.worldSpace) {
        deaths ??= new LocalDeaths();
        deaths.systems.add(child);
        behavior.localDeath = { frames: deaths, parent: parent.emitter.matrixWorld };
      }
      parent.addBehavior(behavior);
    }
  });
  return deaths;
}
