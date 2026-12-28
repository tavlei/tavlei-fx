// Use a parent for heading. The GLB's clip owns the pivot of every child.
export function fellTree(THREE, gltf, base, target) {
  const clip = gltf.animations.find((a) => a.name === 'Fell');
  const { cut, brush, land } = clip.userData.events;
  const heading = new THREE.Group();
  heading.position.copy(base);
  const dx = target.x - base.x;
  const dz = target.z - base.z;
  heading.rotation.y = dx || dz ? Math.atan2(-dz, dx) : 0;
  heading.add(gltf.scene);

  const mixer = new THREE.AnimationMixer(gltf.scene);
  const action = mixer.clipAction(clip);
  action.setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();

  const cues = Object.entries({ cut, brush, land });
  let disposed = false;
  function update(seconds, onCue) {
    if (disposed || !(seconds > 0) || !Number.isFinite(seconds) || action.paused) return;
    const before = action.time;
    mixer.update(seconds);
    for (const [name, t] of cues) {
      if (before < t && t <= action.time) onCue?.(name, t);
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    mixer.stopAllAction();
    mixer.uncacheRoot(gltf.scene);
    heading.removeFromParent();
    heading.remove(gltf.scene);
  }
  return { heading, update, dispose };
}
