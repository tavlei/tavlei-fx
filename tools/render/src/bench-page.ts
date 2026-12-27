// Runs inside Chromium (bundled by bench.ts). Frame time of N simultaneous plays of one effect on a WebGPURenderer.
import * as THREE from 'three';
import { playFx } from '../../../runtimes/web/src/effect';
import { FxBatch } from '../../../runtimes/web/src/batch';
import { preloadMeshes } from '../../../runtimes/web/src/modules/mesh';
import { texturesReady } from '../../../runtimes/web/src/textures';
import { createRenderer } from '../../../runtimes/web/src/renderer';
import type { Fxir } from '@tavlei-fx/spec';
import { cameraFor, type RigView } from './view';
import type { Rig } from './harness';
import { DEFAULT_GROUND, makeGround } from './ground';

export type BenchResult = {
  backend: string;
  plays: number;
  frames: number;
  /** 'shared': all plays draw in one `FxBatch` (as `createFx` does); 'own': each play owns its batches. */
  batching: 'shared' | 'own';
  /** Draw calls of the last measured frame. */
  drawCalls: number;
  /** Mean of (simulation step + render submit + GPU done) per frame, ms. */
  frameMs: number;
  /** Mean CPU part (step of all instances + render call), ms. */
  cpuMs: number;
  p95Ms: number;
  maxMs: number;
  peakParticles: number;
};

async function bench(fx: Fxir, rig: Rig, element: string, view: RigView, plays: number, warmup: number, frames: number, batching: 'shared' | 'own' = 'shared'): Promise<BenchResult> {
  const [w, h] = rig.size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  document.body.appendChild(canvas);
  const renderer = await createRenderer(canvas, { backend: 'webgpu' });
  const backend = (renderer as unknown as { backend: { isWebGPUBackend?: boolean; device?: { queue: { onSubmittedWorkDone(): Promise<void> } } } }).backend;
  if (!backend.isWebGPUBackend || !backend.device) throw new Error('not on the WebGPU backend');
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(rig.background);
  const camera = new THREE.PerspectiveCamera(rig.fovDegrees, w / h, 0.1, 100);
  const cam = cameraFor(rig, view);
  camera.position.fromArray(cam.position);
  camera.lookAt(new THREE.Vector3().fromArray(cam.lookAt));
  camera.updateMatrixWorld(true);
  if ((fx.lights ?? []).length > 0) {
    scene.add(makeGround(rig.ground ?? DEFAULT_GROUND));
  }
  const oneShot = fx.taxonomy.lifecycle === 'one_shot';
  const pt = rig.point ?? [0, 1, 0];
  const from = oneShot ? rig.from : pt, to = oneShot ? rig.to : pt;
  // Every play at the rig position: the worst case for overdraw. Starts are staggered across the effect's duration, and
  // a finished play restarts (pooling), so 100 plays are alive for the whole measurement.
  const batch = batching === 'shared' ? new FxBatch('tsl') : undefined;
  if (batch) scene.add(batch.object);
  await preloadMeshes(fx);
  const insts = Array.from({ length: plays }, () => playFx(fx, { element, from, to, seed: 1, kind: 'tsl', batch }));
  insts.forEach((i) => scene.add(i.object));
  await texturesReady();
  const dt = 1 / 60;
  const lead = Math.max(1, Math.round(fx.duration * 60));
  insts.forEach((inst, k) => {
    for (let s = 0; s < Math.floor((k / plays) * lead); s++) inst.step(dt);
  });
  batch?.flush();
  const device = backend.device;
  const times: number[] = [], cpu: number[] = [];
  let peak = 0;
  let drawCalls = 0;
  for (let f = 0; f < warmup + frames; f++) {
    const t0 = performance.now();
    let particles = 0;
    for (const inst of insts) {
      if (inst.done) inst.reset(from, to);
      inst.step(dt);
      particles += (inst as unknown as { systems: { particleNum: number }[] }).systems.reduce((n, s) => n + s.particleNum, 0);
    }
    batch?.flush();
    renderer.render(scene, camera);
    drawCalls = renderer.info.render.drawCalls;
    const t1 = performance.now();
    await device.queue.onSubmittedWorkDone();
    const t2 = performance.now();
    if (f >= warmup) {
      times.push(t2 - t0);
      cpu.push(t1 - t0);
      peak = Math.max(peak, particles);
    }
  }
  insts.forEach((i) => i.dispose());
  renderer.dispose();
  canvas.remove();
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const sorted = [...times].sort((a, b) => a - b);
  return {
    backend: 'webgpu', plays, frames, batching, drawCalls,
    frameMs: mean(times), cpuMs: mean(cpu),
    p95Ms: sorted[Math.floor(0.95 * (sorted.length - 1))]!, maxMs: sorted[sorted.length - 1]!,
    peakParticles: peak,
  };
}

(window as unknown as { bench: typeof bench }).bench = bench;
