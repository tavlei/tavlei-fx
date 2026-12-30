import * as T from 'three';
import { pads, rangeDots, sightLine, toys } from './harbor.mjs';
import { harbor, pier, deck } from './islands.mjs';
import { actors, loadModels, portraits } from './motion.mjs';
import { signals } from './signals.mjs';

export async function stage(canvas, report) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 105);
  const sea = harbor(scene),
    library = await loadModels();
  const icons = portraits(renderer, library);
  const cast = actors(scene, library),
    art = signals(scene, renderer, cast, report);
  const point = new T.Vector3();
  let width = 0,
    height = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(2, window.devicePixelRatio, Math.sqrt(2550000 / width / height));
    renderer.setSize(Math.round(width * scale), Math.round(height * scale), false);
    const aspect = width / height,
      portrait = aspect < 1.05;
    const pitch = portrait ? 1.048 : 0.848;
    const yaw = portrait ? Math.PI / 2 : 0;
    const viewHeight = portrait ? Math.max(19.5, 10.98 / aspect) : Math.max(9.49, 21.21 / aspect);
    // A quarter turn keeps the same collision map and camera projection
    // for players holding a phone with the long side vertical.
    const center = new T.Vector3(portrait ? -0.32 : 0, 0.401, portrait ? 0 : -0.259);
    camera.position.set(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
    camera.position.multiplyScalar(41).add(center);
    camera.lookAt(center);
    camera.top = viewHeight / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function place(x, y, z) {
    point.set(x, y, z).project(camera);
    return [(1 + point.x) * 0.5 * width, (1 - point.y) * 0.5 * height];
  }
  function sheet(geometry, color, opacity) {
    const mesh = new T.Mesh(
      geometry.rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        depthWrite: false,
        opacity,
        depthTest: false,
      }),
    );
    mesh.renderOrder = 1;
    scene.add(mesh);
    return mesh;
  }
  // A single trail of outlined dots stays legible on dark planks and
  // pale highlights. The highlighted steps are measured on the actual route.
  function dots(radius, color, order) {
    const geometry = new T.CircleGeometry(radius, 12).rotateX(-Math.PI / 2);
    const material = new T.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthWrite: false });
    const mesh = new T.InstancedMesh(geometry, material, rangeDots);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  const markers = [dots(0.153, 0x092f42, 2), dots(0.097, 0xffeb76, 3)];
  const matrix = new T.Matrix4();
  let lastLine = null;
  function markLine(line) {
    if (line === lastLine) return;
    lastLine = line;
    for (const mesh of markers) {
      mesh.count = line?.marks.length ?? 0;
      for (let i = 0; i < mesh.count; i++) {
        const { x, z } = line.marks[i];
        mesh.setMatrixAt(i, matrix.makeTranslation(x, deck + 0.055, z));
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  const edge = sheet(new T.RingGeometry(0.982, 1, 128), 0xfff2a4, 0.96);
  const area = sheet(new T.CircleGeometry(1, 128), 0xe8ffcf, 0.138);
  const focus = sheet(new T.RingGeometry(0.897, 0.981, 52), 0xffef82, 0.97);
  const ice = sheet(new T.RingGeometry(0.86, 1, 32), 0x7deeff, 0.94);
  const frozen = [];
  function draw(state, selected = -1, kind = 0) {
    if (!width || width !== canvas.clientWidth || height !== canvas.clientHeight) resize();
    sea(state.time);
    cast.animate(state);
    art.draw(state.time);
    const slot = state.slots[selected];
    const range = selected < 0 ? null : sightLine(selected, slot?.kind ?? kind, slot?.level ?? 1);
    markLine(range);
    for (const mesh of [area, edge, focus]) {
      mesh.visible = selected >= 0;
      if (!mesh.visible) continue;
      const [x, z] = pads[selected];
      mesh.position.set(x, pier + 0.034, z);
      mesh.scale.setScalar(mesh === focus ? 1 : range.radius);
    }
    let index = 0;
    for (const unit of state.active) {
      if (unit.slowed <= state.time && !unit.boss) continue;
      if (!frozen[index]) {
        const ring = ice.clone();
        ring.material = ice.material.clone();
        ring.material.depthTest = true;
        scene.add(ring);
        frozen.push(ring);
      }
      const ring = frozen[index++];
      ring.visible = true;
      ring.material.color.setHex(unit.slowed > state.time ? 0x27ecff : 0xffd956);
      ring.scale.setScalar(toys[unit.type].scale * (unit.boss ? 1.73 : 1.063));
      ring.position.set(unit.x, deck + 0.035, unit.z);
    }
    for (let i = index; i < frozen.length; i++) frozen[i].visible = false;
    ice.visible = false;
    renderer.render(scene, camera);
  }
  return {
    icons,
    draw,
    place,
    resize,
    handle: art.handle,
    reset: art.reset,
    replay: art.replay,
    dispose: () => {
      for (const mesh of markers) {
        mesh.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      art.dispose();
      renderer.dispose();
    },
  };
}
