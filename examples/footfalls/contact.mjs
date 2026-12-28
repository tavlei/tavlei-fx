// Pass the world-space hit point and the foot's horizontal heading.
// Keep a separate instance for every visible mark.
export function land(playFx, scene, effect, hit, forward) {
  const { x, y, z } = hit;
  const from = [x - forward.x, y, z - forward.z];
  const to = [x, y, z];
  const mark = playFx(effect, { from, to });
  scene.add(mark.object);
  return mark;
}
