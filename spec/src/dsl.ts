import type { Fxir } from './fxir';

/** Typed authoring helper: adds the format version. */
export function defineEffect(fx: Omit<Fxir, 'fxir'>): Fxir {
  return { fxir: '0.1', ...fx };
}
