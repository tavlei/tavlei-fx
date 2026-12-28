import { AnimationMixer, AnimationUtils, LoopOnce } from 'three';

// Pass the result of GLTFLoader.loadAsync. Add model.scene to your scene.
// Call update(deltaSeconds) each frame and hit() once per destruction.
export function shatter(model, keepPose = true) {
  const mixer = new AnimationMixer(model.scene);
  const clip = (name) => model.animations.find((c) => c.name === name);
  const idle = mixer.clipAction(clip('Idle')).play();
  const source = clip('Break');
  // makeClipAdditive edits the clip. Leave the shared GLB data intact.
  const motion = keepPose ? AnimationUtils.makeClipAdditive(source.clone()) : source;
  const debris = mixer.clipAction(motion).setLoop(LoopOnce, 1);
  debris.clampWhenFinished = true;
  let broken = false;

  function hit() {
    if (broken) return;
    broken = true;
    if (keepPose) idle.paused = true;
    else idle.stop();
    debris.reset().play();
    mixer.update(0);
  }
  function reset() {
    broken = false;
    debris.stop();
    idle.reset().play();
    mixer.update(0);
  }
  return { hit, reset, update: (deltaSeconds) => mixer.update(deltaSeconds) };
}
