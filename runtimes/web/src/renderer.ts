// The two three.js renderers tavlei-fx draws with: the classic WebGLRenderer (GLSL materials, launch path and parity
// reference) and WebGPURenderer (TSL node materials; WebGPU backend, or its WebGL2 backend when WebGPU is missing).
import type * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';

export type FxRenderer = THREE.WebGLRenderer | WebGPURenderer;
export type Backend = 'auto' | 'webgpu' | 'webgl2';

export const NO_WEBGPU_LINE = 'tavlei-fx: WebGPU is not available here; WebGPURenderer uses its WebGL2 backend.';

/**
 * A WebGPURenderer on `canvas`, initialised. `'auto'` (default) picks WebGPU when `navigator.gpu` exists, else the
 * WebGL2 backend with one console.info line; `'webgl2'` forces the WebGL2 backend; `'webgpu'` never falls back silently
 * (three.js itself falls back and warns when the adapter is missing).
 */
export async function createRenderer(canvas: HTMLCanvasElement, o: { backend?: Backend } = {}): Promise<WebGPURenderer> {
  const backend = o.backend ?? 'auto';
  const hasGpu = typeof navigator !== 'undefined' && !!(navigator as Navigator & { gpu?: unknown }).gpu;
  const forceWebGL = backend === 'webgl2' || (backend === 'auto' && !hasGpu);
  if (backend === 'auto' && !hasGpu) console.info(NO_WEBGPU_LINE);
  const r = new WebGPURenderer({ canvas, antialias: false, forceWebGL });
  await r.init();
  return r;
}

/** `'tsl'` for WebGPURenderer (either backend), `'glsl'` for the classic WebGLRenderer. */
export function rendererKind(r: FxRenderer): 'glsl' | 'tsl' {
  if ((r as { isWebGPURenderer?: boolean }).isWebGPURenderer) return 'tsl';
  if ((r as { isWebGLRenderer?: boolean }).isWebGLRenderer) return 'glsl';
  throw new Error('unknown renderer: pass a THREE.WebGLRenderer or a WebGPURenderer from three/webgpu');
}
