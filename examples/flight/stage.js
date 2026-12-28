import * as THREE from 'three';
import { assetUrl, createRegistry, createFxWithRegistry, texturesReady } from 'tavlei-fx/game';
import defs from 'lesson:effects';
import { createActors } from '../showcase/actors.ts';
import { createSky } from '../showcase/sky.ts';
import { buildStage } from '../showcase/stage.ts';
import { mount } from './flight.mjs';

export function stage(canvas) {
  if (typeof __TAVLEI_GUIDE_FILES__ !== 'undefined') {
    const routes = new Map(
      Object.entries(__TAVLEI_GUIDE_FILES__).map(([file, index]) => [
        assetUrl(file),
        globalThis.TavleiPart[index],
      ]),
    );
    THREE.DefaultLoadingManager.setURLModifier((url) => {
      if (!routes.get(url)) throw Error('Missing offline texture');
      return routes.get(url);
    });
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const scene = new THREE.Scene();
  createSky(scene);
  scene.fog = new THREE.Fog('#655887', 10, 25);
  const arena = buildStage(scene);
  const span = 2.13;
  arena.alignActors(-span, span);

  function make(x) {
    const actor = createActors(scene);
    actor.enemy.visible = false;
    actor.hero.position.x = x;
    actor.hero.rotation.y = x < 0 ? 0.36 : -0.18;
    const back = new THREE.Object3D();
    back.position.set(0, 0.74, -0.05);
    actor.hero.add(back);
    return { actor, back };
  }
  const left = make(-span);
  const right = make(span);
  // Read the fixed point once at ground level, before the first pose or a style change.
  const point = left.back.getWorldPosition(new THREE.Vector3()).toArray();
  const fx = createFxWithRegistry({ scene, camera, renderer, registry: createRegistry(defs) });
  let time = 0,
    height = 0;
  let mounts = [];
  let epoch = 0;
  const pose = () => {
    left.actor.hero.position.y = right.actor.hero.position.y = height;
    arena.liftActors(height);
  };
  function advance(delta) {
    time += delta;
    pose();
    left.actor.update(time, delta);
    right.actor.update(time, delta);
    arena.update(time, delta, false);
    fx.update(delta);
  }
  const contacts = () => mounts.forEach((m) => (height > 0 ? m.takeOff() : m.land()));

  return {
    async select(look, y) {
      const id = ++epoch;
      mounts.forEach((m) => m.land());
      advance(1 / 60);
      height = y;
      pose();
      mounts = [mount(fx, point, look), mount(fx, right.back, look)];
      // Load on selection, even when the player is on the ground.
      mounts.forEach((m) => m.takeOff());
      await texturesReady();
      if (id !== epoch) return false;
      contacts();
      for (let i = 0; i < 47; i++) advance(1 / 60);
      return true;
    },
    move(value) {
      const changed = value > 0 !== height > 0;
      height = value;
      pose();
      if (changed) {
        contacts();
        // Show the new pose when the control is changed while paused.
        for (let i = 0; i < (height ? 8 : 1); i++) advance(1 / 60);
      } else {
        advance(0);
      }
    },
    draw(dt = 0) {
      // Keep both sides on one simulation clock, including slow frames.
      const n = Math.ceil(dt * 60);
      for (let i = 0; i < n; ++i) advance(dt / n);
      renderer.render(scene, camera);
    },
    resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1600 / w));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.set(0, 2.64, Math.max(6.7, 12.2 / camera.aspect));
      camera.lookAt(0, 1.92, 0);
      camera.updateProjectionMatrix();
    },
    dispose() {
      ++epoch;
      mounts.forEach((m) => m.land());
      fx.dispose();
      renderer.dispose();
    },
  };
}
