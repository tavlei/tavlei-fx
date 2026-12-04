// FXIR `noise` → quarks Noise (position noise). `strength` → power (m), `frequency` → frequency.
// Not mapped (quarks has no equivalent): `scrollSpeed` and `octaves`; quarks' Noise is one simplex octave over age.
import { ConstantValue, Noise } from 'three.quarks';
import type { Emitter } from '@tavlei-fx/spec';

export function noiseBehavior(em: Emitter): Noise | null {
  const n = em.noise;
  if (!n) return null;
  return new Noise(new ConstantValue(n.frequency), new ConstantValue(n.strength));
}
