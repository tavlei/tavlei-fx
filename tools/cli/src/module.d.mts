import type { EffectExample } from './example.mjs';

export function saveModule(
  root: string,
  example: EffectExample,
  options: { assets?: string; fetch?: boolean; out?: string },
): Promise<{
  filename: string;
  bytes: number;
  ref: string;
  style: string;
  event?: string;
  assets: string[];
  task: string;
}>;
export function artwork(
  path: string,
  entry: { bytes: number; sha256: string },
  tag: string,
  local: string | undefined,
  signal: AbortSignal,
): Promise<Uint8Array>;
