// One renderer and one fixed clock for the entire composition.
// The editor, the offline HTML and the exported Svelte app use this player.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { playFx } from '../../runtimes/web/src/effect';
import { preloadMeshes } from '../../runtimes/web/src/modules/mesh';
import { texturesReady, assetUrl } from '../../runtimes/web/src/textures';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { placementFor } from '../../tools/render/src/view';
import rig from '../../spec/render-rig.json';
import { createHarbor } from '../previews/harbor.js';
import { endTime, frameFor, clamp } from './mix.mjs';

// Reuse exactly the same clock in the editor and in transparent sprite exports.
export function createTrack(l) {
  const points = placementFor(l.fx, rig);
  const offset = (p) => [p[0] + l.x, p[1] + l.y, p[2]];
  const from = offset(points.from),
    to = offset(points.to);
  const player = playFx(l.fx, { from, to, seed: l.fx.seed, element: l.element });

  return { l, player, from, to, tick: 0 };
}
export function advanceTracks(tracks, cursor) {
  for (const state of tracks) {
    const { l, player, from, to } = state;
    const frame = frameFor(cursor, l);
    player.object.visible = frame >= 0;
    if (state.tick > 0 && frame < state.tick) {
      player.reset(from, to);
      state.tick = 0;
    }
    if (frame < 0) continue;
    while (state.tick < frame && !player.done) {
      state.tick++;
      if (l.lifecycle === 'compound' && state.tick === Math.round(0.5 * l.duration * 60)) player.proc();
      player.step(1 / 60);
    }
  }
}

export function createPlayer(canvas, notify, fail) {
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minDistance = 1.7;
  controls.maxDistance = 13;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let harbor,
    requested = 0,
    tracks = [],
    running = !motion.matches,
    dirty = true,
    closed = false,
    loading = false;
  let cursor = 0,
    span = 1,
    speed = 1,
    last = 0,
    request = 0;
  const manager = THREE.DefaultLoadingManager;
  const paths = new Map(),
    bad = new Set();
  manager.setURLModifier((url) => paths.get(url) ?? url);
  const previousError = manager.onError;
  manager.onError = (url) => bad.add(url);
  function home() {
    camera.position.set(0, 1.734, 6.331);
    controls.target.set(0, 1.034, 0);
    controls.update();
    dirty = true;
  }
  function setStage(setting) {
    const mode = setting === 'studio' ? '' : setting;
    if (mode && !harbor) harbor = createHarbor(scene);
    harbor?.choose(mode);
    controls.maxPolarAngle = mode ? Math.PI * 0.494 : Math.PI;
    controls.update();
    dirty = true;
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) / Math.min(1, camera.aspect)),
    );
    camera.updateProjectionMatrix();
    dirty = true;
  }
  function disposeTracks(items) {
    for (const t of items) t.player.dispose();
  }
  function stepTo(secs) {
    cursor = clamp(secs, 0, span);
    advanceTracks(tracks, cursor);
    dirty = true;
    notify(cursor, span, running);
  }
  function render() {
    const active = tracks.find((t) => !t.l.mute && t.l.lifecycle === 'one_shot' && t.player.object.visible);
    harbor?.pose(active ? cursor - active.l.at : cursor, active?.l.fx ?? { taxonomy: { lifecycle: 'loop' } });
    renderer.render(scene, camera);
    dirty = false;
  }
  function frame(now) {
    if (!closed && !document.hidden && tracks.length) {
      if (running && !loading) {
        const dt = last ? Math.min(0.085, (now - last) / 1000) : 0;
        last = now;
        if (dt) stepTo((cursor + dt * speed) % span);
      }
      if (dirty) render();
    }
    if (!closed) request = requestAnimationFrame(frame);
  }
  async function load(items, assets, setting, start) {
    const token = ++requested;
    const fresh = [];
    loading = true;
    try {
      const needed = new Set();
      for (const row of items)
        for (const path of assetsFor(row.fx)) {
          const url = assets[path] ?? new URL('assets/' + path, document.baseURI).href;
          paths.set(assetUrl(path), url);
          needed.add(url);
        }
      await Promise.all(items.map((l) => preloadMeshes(l.fx)));
      if (closed || token !== requested) return false;
      for (const l of items) fresh.push(createTrack(l));
      await texturesReady();
      if (closed || token !== requested) {
        disposeTracks(fresh);
        return false;
      }
      if ([...needed].some((url) => bad.has(url)))
        throw Error('A texture did not load. Reload to try again.');
      disposeTracks(tracks);
      tracks = fresh;
      for (const { player } of tracks) scene.add(player.object);
      span = endTime(items);
      last = 0;
      setStage(setting);
      stepTo(start ?? (running ? 0 : Math.min(span * 0.42, 1.46)));
      render();
      return true;
    } catch (e) {
      disposeTracks(fresh);
      if (tracks === fresh) tracks = [];
      if (token === requested && !closed) throw e;
      return false;
    } finally {
      if (token === requested) loading = false;
    }
  }
  function pause(yes) {
    running = !yes;
    last = 0;
    notify(cursor, span, running);
  }
  function reduced() {
    if (motion.matches) pause(true);
  }
  function lost(e) {
    e.preventDefault();
    pause(true);
    fail('Graphics interrupted. Reload to restore the scene.');
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener('change', () => {
    dirty = true;
  });
  motion.addEventListener('change', reduced);
  canvas.addEventListener('webglcontextlost', lost);
  home();
  resize();
  request = requestAnimationFrame(frame);
  return {
    load,
    home,
    setStage,
    camera: () => camera.clone(),
    pause,
    toggle() {
      if (!running && cursor === span) stepTo(0);
      pause(running);
    },
    replay() {
      stepTo(0);
      pause(false);
    },
    rate(n) {
      speed = n;
    },
    seek(t) {
      pause(true);
      stepTo(t);
    },
    dispose() {
      closed = true;
      requested++;
      cancelAnimationFrame(request);
      motion.removeEventListener('change', reduced);
      canvas.removeEventListener('webglcontextlost', lost);
      observer.disconnect();
      controls.dispose();
      disposeTracks(tracks);
      harbor?.dispose();
      manager.setURLModifier(undefined);
      manager.onError = previousError;
      renderer.dispose();
    },
  };
}
