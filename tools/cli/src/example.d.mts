import type { Fxir } from '@tavlei-fx/spec';
export type EffectExample = {
  style: string;
  element: string;
  lifecycle: string;
  registryKey: string;
  events: string[];
  gameplay?: { event: string; task: string; three: string; unity: string; link: string };
  unity: { source: string; cleanup?: string };
  source: string;
  cleanup?: string;
  assets: string[];
  preview: string;
  poster: string;
};
export function makeExample(
  fx: Fxir,
  element: string,
  selection?: { phrase?: string; event?: string },
): EffectExample | undefined;
