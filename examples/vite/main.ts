// Plays `projectile/orb:fire` from the left of the scene to the right. `?renderer=webgpu` draws with WebGPURenderer
// (its WebGL2 backend where WebGPU is missing); the default is the classic WebGLRenderer.
import * as THREE from 'three';
import { createFx, createRenderer, type FxRenderer } from 'tavlei-fx';

declare global {
  interface Window {
    __hits: number;
    __ready: boolean;
  }
}
window.__hits = 0;
window.__ready = false;

async function main(): Promise<void> {
  const canvas = document.createElement('canvas');
  document.body.append(canvas);
  const useWebGpu = new URLSearchParams(location.search).get('renderer') === 'webgpu';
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
  fx.play('projectile/orb:fire', { from: [-3, 1, 0], to: [3, 1, 0] }).onHit(() => {
    window.__hits++;
  });

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    fx.update(Math.min(clock.getDelta(), 0.1)); // required: steps every effect
    renderer.render(scene, camera);
  });
  window.__ready = true;
}

void main();
