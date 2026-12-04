// FXIR `subEmitters` → quarks EmitSubParticleSystem (birth / death). A sub emitter (`sub: true`) has no phase: it emits
// only through its parent (onlyUsedByOther), once per parent particle event.
import { EmitSubParticleSystem, SubParticleEmitMode, type ParticleSystem } from 'three.quarks';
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

/** Adds the sub-emitter behaviours; `systems` are in `fx.emitters` order. */
export function wireSubEmitters(fx: Fxir, systems: readonly ParticleSystem[]): void {
  fx.emitters.forEach((em, i) => {
    for (const s of em.subEmitters ?? []) {
      const j = fx.emitters.findIndex((e) => e.id === s.emitter);
      if (j < 0) throw new Error(`emitter "${em.id}": sub emitter "${s.emitter}" not in effect\nFix the effect: npm run fx:build validates it`);
      const mode = s.trigger === 'birth' ? SubParticleEmitMode.Birth : SubParticleEmitMode.Death;
      systems[i]!.addBehavior(new EmitSubParticleSystem(systems[i]!, false, systems[j]!.emitter, mode));
    }
  });
}
