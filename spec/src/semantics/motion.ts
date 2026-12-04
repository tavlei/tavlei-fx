import type { Fxir } from '../fxir';

export type Vec3 = [number, number, number];

export function anchorPosition(
  fx: Fxir,
  anchor: 'source' | 'projectile' | 'target',
  from: Vec3,
  to: Vec3,
  t: number,
): Vec3 {
  if (anchor === 'source') return [...from];
  if (anchor === 'target') return [...to];
  if (fx.motion.kind === 'none') return [...from];
  const travel = fx.phases.find((p) => p.name === 'travel');
  const s = travel ? Math.min(1, Math.max(0, (t - travel.start) / (travel.end - travel.start))) : 0;
  const pos: Vec3 = [
    from[0] + (to[0] - from[0]) * s,
    from[1] + (to[1] - from[1]) * s,
    from[2] + (to[2] - from[2]) * s,
  ];
  // arc: bulge of `height` at mid travel; homing: the same bulge when `height` is set (none = straight)
  if (fx.motion.kind === 'arc' || fx.motion.kind === 'homing') pos[1] += (fx.motion.height ?? 0) * 4 * s * (1 - s);
  return pos;
}
