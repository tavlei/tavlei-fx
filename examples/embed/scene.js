import * as THREE from 'three';
import { createHarbor } from '../previews/harbor.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { playFx } from '../../runtimes/web/src/effect';
import { assetUrl, texturesReady } from '../../runtimes/web/src/textures';
import { preloadMeshes } from '../../runtimes/web/src/modules/mesh';
import { cameraFor, placementFor, viewFor } from '../../tools/render/src/view';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import rig from '../../spec/render-rig.json';

// The frame loads a single FXIR and uses the stock three.js player. Meshes
// must resolve before the first particle is constructed.
export async function createScene(canvas, fx, selection, localAssets) {
  const routes = new Map(
    assetsFor(fx).map((file) => [
      assetUrl(file),
      localAssets ? localAssets.get(file) : new URL(selection.directory + 'assets/' + file, location.href).href,
    ]),
  );
  const manager = THREE.DefaultLoadingManager;
  let missing = false;
  manager.setURLModifier((input) => {
    if (!routes.get(input)) throw Error('Unlisted resource');
    return routes.get(input);
  });
  manager.onError = () => {
    missing = true;
  };
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  let instance, controls, harbor;
  try {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(rig.fovDegrees, 1, 0.01, 100);
    const position = cameraFor(rig, viewFor(fx));
    camera.position.set(...position.position);
    controls = new OrbitControls(camera, canvas);
    controls.target.set(...position.lookAt);
    controls.enablePan = false;
    controls.enableZoom = false;
    if (selection.stage) {
      harbor = createHarbor(scene);
      harbor.choose(selection.stage);
      controls.maxPolarAngle = Math.PI * 0.494;
    }
    controls.update();
    controls.saveState();
    await preloadMeshes(fx);
    const { from, to } = placementFor(fx, rig);
    instance = playFx(fx, { element: selection.palette || fx.defaultElement, from, to, seed: fx.seed });
    scene.add(instance.object);
    await texturesReady();
    if (missing) throw Error('Missing FXIR resource');
    const render = () => {
      harbor?.pose(age, fx);
      renderer.render(scene, camera);
    };
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = THREE.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(rig.fovDegrees / 2)) / Math.min(1, camera.aspect)),
      );
      camera.updateProjectionMatrix();
      render();
    };
    const observe = new ResizeObserver(fit);
    observe.observe(canvas);
    controls.addEventListener('change', render);
    const step = 1 / 60,
      once = fx.taxonomy.lifecycle === 'one_shot';
    let carry = 0,
      age = 0;
    function replay() {
      instance.reset(from, to);
      age = carry = 0;
    }
    function advance(seconds) {
      carry += seconds;
      while (carry >= step) {
        carry -= step;
        if (instance.done || (once && age >= fx.duration)) {
          instance.reset(from, to);
          age = 0;
        }
        instance.step(step);
        age += step;
      }
      render();
    }
    return {
      fit,
      advance,
      replay,
      trigger() {
        instance.proc();
      },
      home() {
        controls.reset();
      },
      destroy() {
        observe.disconnect();
        harbor?.dispose();
        controls.dispose();
        instance.dispose();
        renderer.dispose();
      },
    };
  } catch (err) {
    harbor?.dispose();
    controls?.dispose();
    instance?.dispose();
    renderer.dispose();
    throw err;
  }
}
