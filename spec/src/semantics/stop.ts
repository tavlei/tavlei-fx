import type { Fxir } from '../fxir';

// What `stop()` does to particles already alive. Mirrored in runtimes/unity/Runtime/Core/StopRule.cs and pinned by
// spec/test-vectors/stop.json.
//
// stop() (loop / compound, the first call): the clock jumps to the outro (clock.ts), so loop emitters stop emitting.
// Particles of the loop phase that are still alive then play the rest of their life within the fade: each keeps its
// normalised age (so its colour and size curves stay where they are) and reaches the end of its life after at most
// `stopFade(fx)` seconds. The fade is the outro's length, so the last loop particle dies when the effect is done;
// without an outro the fade is 0 and they die at once. Particles of other phases are untouched.

/** Seconds a live loop particle may still live after stop(): the outro's length, 0 without an outro. */
export function stopFade(fx: Fxir): number {
  const outro = fx.phases.find((p) => p.name === 'outro');
  return outro ? outro.end - outro.start : 0;
}

/** Ids (FXIR order) of the emitters whose live particles stop() fades: loop-phase emitters and their sub emitters. */
export function stopEmitters(fx: Fxir): string[] {
  const ids = new Set<string>();
  for (const e of fx.emitters) {
    if (e.phase !== 'loop') continue;
    ids.add(e.id);
    for (const s of e.subEmitters ?? []) ids.add(s.emitter);
  }
  return fx.emitters.filter((e) => ids.has(e.id)).map((e) => e.id);
}

/**
 * One live particle at stop(): `age` and `life` in seconds. Returns its new age and life: unchanged when it would die
 * within `fade` anyway; otherwise the same normalised age with `life - age = fade`. `fade <= 0` (or a particle at the
 * end of its life): age = life, so the engine removes it at its next update.
 */
export function stopParticle(age: number, life: number, fade: number): { age: number; life: number } {
  if (life - age <= fade) return { age, life };
  if (fade <= 0 || life <= 0 || age >= life) return { age: life, life };
  const p = age / life;
  const next = fade / (1 - p);
  return { age: p * next, life: next };
}
