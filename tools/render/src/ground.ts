import * as THREE from 'three';

export type Ground = { y: number; radius: number; color: string; whenLit?: boolean };

export const DEFAULT_GROUND: Ground = { y: 0, radius: 4, color: '#3a3a40', whenLit: true };

/**
 * The rig ground for a lit effect: a light receiver, not a surface. The disc adds only the light it receives (additive
 * blend, albedo `color`) to whatever is behind it, so with no light on it the frame keeps the sheet background, dark or
 * light pass. It writes no depth (billboards at y = 0 are not cut in half) and draws before the effect's batches
 * (renderOrder below theirs), so particles always sit on top of the pool.
 */
export function makeGround(g: Ground): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({
    color: g.color,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(g.radius, 48), material);
  disc.name = 'rig_ground';
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = g.y - 0.001;
  disc.renderOrder = -1;
  return disc;
}
