import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { VariantKey } from './records';

/** Repo root (the directory with the workspaces package.json). */
export function repoRoot(): string {
  return resolve(import.meta.dirname, '../../..');
}

/** sha256 hex of the .fx.json bytes: records store it so a changed effect makes them stale. */
export function fxHash(fxJsonPath: string): string {
  return createHash('sha256').update(readFileSync(fxJsonPath)).digest('hex');
}

// All paths are repo-relative with forward slashes.
export const variantPath = (k: VariantKey): string => `effects/${k.id}/${k.style}.fx.json`;
export const reviewPath = (k: VariantKey, round: number): string => `factory/reviews/${k.id}/${k.style}/round-${round}.json`;
/** The three critics never share a file: local filter, Jev filter, Opus critic. (`reviewPath` = the old plain name, still read.) */
export const filterReviewPath = (k: VariantKey, round: number, critic: 'local' | 'jev'): string =>
  `factory/reviews/${k.id}/${k.style}/round-${round}-${critic}.json`;
export const parityPath = (k: VariantKey): string => `factory/parity/${k.id}/${k.style}.json`;
