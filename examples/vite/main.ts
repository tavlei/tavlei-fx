// Plays `projectile/orb:fire` from the left of the scene to the right. `?renderer=webgpu` draws with WebGPURenderer
// (its WebGL2 backend where WebGPU is missing); the default is the classic WebGLRenderer.
import * as THREE from 'three';
import { createFx, createRenderer, texturesReady, type FxRenderer } from 'tavlei-fx';

declare global {
  interface Window {
    __hits: number;
    __ready: boolean;
    __done: number;
  }
}
window.__hits = 0;
window.__done = 0;
window.__ready = false;

async function main(): Promise<void> {
  const canvas = document.createElement('canvas');
  document.body.append(canvas);
  const params = new URLSearchParams(location.search);
  const useWebGpu = params.get('renderer') === 'webgpu';
  const renderer: FxRenderer = useWebGpu
    ? await createRenderer(canvas)
    : new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(innerWidth, innerHeight, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101418');
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 1.5, 8);
  camera.lookAt(0, 1, 0);

  const fx = createFx({ scene, renderer, camera });
  // ?effect=blizzard exercises the two file textures listed in vite.config.ts.
  const play = params.get('effect') === 'blizzard'
    ? fx.play('aoe/blizzard:ice', { at: [0, 1, 0] })
    : fx.play('projectile/orb:fire', { from: [-3, 1, 0], to: [3, 1, 0] });
  play.onHit(() => {
    window.__hits++;
  });

  play.onDone(() => {
    window.__done++;
  });

  await texturesReady();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    fx.update(Math.min(clock.getDelta(), 0.1)); // required: steps every effect
    renderer.render(scene, camera);
  });
  window.__ready = true;
}

void main();
