import { AnimationMixer, LoopOnce } from 'three';
import { shatter } from './shatter.mjs';

export const models = [
  { id: 'windmill', name: 'Windmill', part: 'sail_0', label: 'Sail', time: 1.5, span: 3.42 },
  { id: 'gatehouse', name: 'Gatehouse', part: 'gate_grille', label: 'Gate', time: 2, span: 3.6 },
  { id: 'observatory', name: 'Observatory', part: 'dome_scope', label: 'Telescope', time: 1, span: 3.32 },
  { id: 'tea-house', name: 'Tea house', part: 'left_lantern', label: 'Lantern', time: 0.33, span: 3.72 },
];

export const seconds = { idle: 4, hold: 0.55, break: 1.78, build: 2.09 };
// The comparison pauses at frame zero of Break so the change is visible.
export function phase(t, at) {
  if (t < at) return ['idle', t];
  t -= at;
  if (t < seconds.hold) return ['hit', 0];
  t -= seconds.hold;
  if (t < seconds.break) return ['break', t];
  return ['build', Math.min(seconds.build, t - seconds.break)];
}
export function length(at) {
  return at + seconds.hold + seconds.break + seconds.build;
}

// Use the same code as the copyable game snippet. Scrubbing backwards
// resamples from idle. Forward playback only advances by the elapsed time.
export function samplePlayer(model, keepPose, info) {
  const player = shatter(model, keepPose);
  const builder = new AnimationMixer(model.scene);
  const build = builder.clipAction(model.animations.find((c) => c.name === 'Build')).setLoop(LoopOnce, 1);
  build.clampWhenFinished = true;
  const node = model.scene.getObjectByName(info.part);
  let last = '',
    lastTime = 0,
    lastAt = -1;
  function show(which, time, at) {
    const kind = which === 'hit' ? 'break' : which;
    const restart = kind !== last || time < lastTime || lastAt !== at;
    if (restart) {
      if (last === 'build') build.stop();
      player.reset();
      if (kind === 'break') {
        player.update(at);
        player.hit();
      } else if (kind === 'build') {
        build.reset().play();
      }
    }
    const delta = restart ? time : time - lastTime;
    if (kind === 'build') builder.update(delta);
    else player.update(delta);
    last = kind;
    lastTime = time;
    lastAt = at;
  }
  function measure(at) {
    show('idle', at, at);
    const p = node.position.clone(),
      q = node.quaternion.clone();
    show('hit', 0, at);
    return info.part === 'gate_grille'
      ? (p.distanceTo(node.position) * 100).toFixed(1) + ' cm'
      : ((q.angleTo(node.quaternion) * 180) / Math.PI).toFixed(1) + '°';
  }
  return { show, measure };
}
