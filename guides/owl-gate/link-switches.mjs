import { AnimationMixer, LoopOnce } from 'three';

// One GLTFLoader result per switch, in signal order. Give each its own scene.
export function linkSwitches(models) {
  if (!models.length) throw Error('Supply at least one switch');
  const items = models.map(({ scene, animations }) => {
    const clip = animations.find((a) => a.name === 'Activate');
    const { trigger, ready } = clip?.userData?.events ?? {};
    if (!(0 < trigger && trigger < ready && ready <= clip.duration)) throw Error('Check Activate markers');
    return { scene, clip, trigger, ready };
  });
  // GLB markers use seconds. Keep sums like 0.764 + 0.622 on the same
  // boundary as a seek to 1.386, including after a round trip through a URL.
  const round = (s) => Math.round(s * 1e9) / 1e9;
  let start = 0;
  const steps = items.map(({ trigger, ready }, index) => {
    const step = { index, start, cue: round(start + trigger), end: round(start + ready) };
    start = step.cue;
    return step;
  });
  const duration = Math.max(...steps.map((s) => s.end));
  const players = items.map(({ scene, clip, ready }, index) => {
    const mixer = new AnimationMixer(scene);
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1).play();
    action.paused = true;
    return {
      sample(time) {
        action.time = Math.max(0, Math.min(ready, time - steps[index].start));
        mixer.update(0);
      },
      dispose() {
        mixer.stopAllAction();
        mixer.uncacheRoot(scene);
      },
    };
  });
  let time = 0,
    target = 0,
    disposed = false;
  function pose(seconds) {
    time = seconds;
    for (const player of players) player.sample(time);
  }
  pose(0);
  return {
    steps,
    duration,
    get time() {
      return time;
    },
    get moving() {
      return !disposed && time !== target;
    },
    get open() {
      return !disposed && time === duration && target === duration;
    },
    go(forward) {
      if (!disposed) target = forward ? duration : 0;
    },
    seek(seconds) {
      // Scrubbing restores state without replaying one-shot events.
      if (disposed || !Number.isFinite(seconds)) return;
      target = Math.max(0, Math.min(duration, seconds));
      pose(target);
    },
    update(deltaSeconds) {
      if (disposed || target === time || !(deltaSeconds > 0) || !Number.isFinite(deltaSeconds)) return [];
      const from = time;
      const forward = target > from;
      const next = forward ? Math.min(target, from + deltaSeconds) : Math.max(target, from - deltaSeconds);
      // Cancel floating point noise at authored boundaries, in either direction.
      const stop = steps.find((s) => Math.abs(s.cue - next) < 1e-12)?.cue;
      pose(Math.abs(target - next) < 1e-12 ? target : (stop ?? next));
      const passed = steps.filter(({ cue }) =>
        forward ? from < cue && cue <= time : time < cue && cue <= from,
      );
      if (!forward) passed.reverse();
      return passed.map(({ index, cue }) => ({ index, cue, active: forward }));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const player of players) player.dispose();
    },
  };
}
