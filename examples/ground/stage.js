import * as T from 'three';
import { createFxWithRegistry, createRegistry } from 'tavlei-fx/game';
import defs from 'lesson:effects';
import { buildStage } from '../showcase/stage.ts';
import { createActors } from '../showcase/actors.ts';
import { createSky } from '../showcase/sky.ts';

// A low step covers a slice of the ring even from above. This matters
// because a marker drawn on top of everything can look correct in an
// empty test scene.
function stoneStep(scene) {
  const step = new T.Group();
  for (const [w, h, d, y, c] of [
    [1.06, 0.18, 0.64, 0.09, 0x24233b],
    [1.08, 0.034, 0.665, 0.185, 0xe7a954],
    [1.02, 0.073, 0.64, 0.232, 0x525670],
    [0.91, 0.026, 0.518, 0.275, 0x788096],
  ]) {
    const layer = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color: c, roughness: 0.7 }),
    );
    layer.position.y = y;
    layer.receiveShadow = true;
    step.add(layer);
  }
  const metal = new T.MeshStandardMaterial({ color: 0xffce75, roughness: 0.39, metalness: 0.24 });
  for (const s of [-1, 0, 1]) {
    const pin = new T.Mesh(new T.BoxGeometry(0.093, 0.018, 0.093), metal);
    pin.rotation.y = Math.PI / 4;
    pin.position.set(0.229 * s, 0.291, 0);
    step.add(pin);
  }
  step.position.set(1.19, 0, 0.985);
  step.rotation.y = 0.475;
  scene.add(step);
  return step;
}

export function stage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 110);
  const scene = new T.Scene(),
    layer = new T.Scene();
  scene.add(layer);
  createSky(scene);
  scene.fog = new T.Fog('#605685', 11, 24);
  const arena = buildStage(scene);
  const actors = createActors(scene);
  actors.enemy.visible = false;
  actors.hero.position.set(0, 0, 0);
  actors.hero.rotation.y = 0.294;
  const step = stoneStep(scene);
  const registry = createRegistry(defs);
  // Both views share a single simulation. Only the material's depth state
  // changes between draws. This scene contains horizontal particles only.
  let fx,
    frame = -1,
    element;
  function seek(n, palette) {
    if (frame === n && element === palette) return;
    if (frame < 0 || n < frame || palette !== element) {
      fx?.dispose();
      frame = 0;
      element = palette;
      fx = createFxWithRegistry({ scene: layer, camera, renderer, registry });
      fx.play('nova/ring:' + element, { at: [0, 0, 0], style: 'toon', seed: 21 });
    }
    while (frame < n) {
      fx.update(1 / 60);
      frame++;
    }
    const t = n / 60;
    actors.hero.scale.y = 1 - 0.16 * Math.sin(23 * t) * Math.exp(-11 * t);
    actors.update(t, 0);
    arena.alignActors(0, 19);
    arena.liftActors(0);
    arena.update(t, 0, false);
  }
  function frameSize(w, h) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2, 1900 / w, 1420 / h);
    return [Math.max(4, 2 * Math.round(w * ratio * 0.5)), Math.max(4, 2 * Math.round(h * ratio * 0.5))];
  }
  function render(state) {
    const [w, h] = frameSize(canvas.clientWidth, canvas.clientHeight);
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false);
    const stack = canvas.clientHeight > canvas.clientWidth;
    const width = stack ? w : w / 2,
      height = stack ? h / 2 : h;
    const elevation = (state.degrees * Math.PI) / 180;
    camera.aspect = width / height;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.tan((39 * Math.PI) / 360) / Math.min(1, camera.aspect / 1.39)),
    );
    camera.updateProjectionMatrix();
    const r = 5.73 + 0.841 * Math.sin(elevation);
    const y = 0.598 * Math.cos(elevation);
    camera.position.set(
      0.18 * r * Math.cos(elevation),
      r * Math.sin(elevation) + y,
      0.984 * r * Math.cos(elevation),
    );
    camera.lookAt(0, y, 0);
    step.visible = state.obstruction;
    seek(state.frame, state.element);
    const materials = new Set();
    layer.traverse((node) => {
      if (node.material?.polygonOffset) materials.add(node.material);
    });
    function draw(index) {
      const x = stack ? 0 : index * width,
        y = stack ? (1 - index) * height : 0;
      renderer.setViewport(x, y, width, height);
      renderer.setScissor(x, y, width, height);
      renderer.render(scene, camera);
    }
    renderer.setScissorTest(true);
    try {
      for (const m of materials) {
        m.polygonOffset = false;
        m.depthTest = state.compare !== 'through';
      }
      draw(0);
    } finally {
      for (const m of materials) {
        m.polygonOffset = true;
        m.depthTest = true;
      }
    }
    draw(1);
    renderer.setScissorTest(false);
  }
  return {
    render,
    dispose() {
      fx?.dispose();
      renderer.dispose();
    },
  };
}
