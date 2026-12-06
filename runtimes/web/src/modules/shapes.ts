// FXIR `shape` sphere and circle: spawn uniform in the volume (sphere) and in the area (circle), as Unity's shape module
// does (radiusThickness 1). quarks picks the radius as `R * u` (u uniform 0..1), which bunches spawns toward the centre
// (mean 0.5 R instead of 0.75 R for a sphere, 0.67 R for a circle). The subclasses keep quarks' own draws (same count and
// order of Math.random calls, so the rest of a seeded run is unchanged) and move each particle along its direction to
// `R * cbrt(u)` (sphere) or `R * sqrt(u)` (circle). Velocity stays radial at the start speed. Cones already sample their
// base uniformly in area.
import { CircleEmitter, SphereEmitter, type EmissionState, type Particle } from 'three.quarks';

/** Moves `p` from radius `R * u` to `R * f(u)` along its direction. */
function remap(p: Particle, radius: number, f: (u: number) => number): void {
  if (radius <= 0) return;
  const r = p.position.length();
  if (r <= 0) return;
  const u = Math.min(1, r / radius);
  p.position.multiplyScalar(f(u) / u);
}

export class VolumeSphereEmitter extends SphereEmitter {
  override initialize(p: Particle, state: EmissionState): void {
    super.initialize(p, state);
    remap(p, this.radius, Math.cbrt);
  }
}

export class AreaCircleEmitter extends CircleEmitter {
  override initialize(p: Particle, state: EmissionState): void {
    super.initialize(p, state);
    remap(p, this.radius, Math.sqrt);
  }
}
