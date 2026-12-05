// The overdraw metric of a render (metrics.json → the factory budget check, tools/budget).
import * as THREE from 'three';
import { RenderMode } from 'three.quarks';

export type OverdrawSystem = {
  particleNum: number;
  particles: { position: THREE.Vector3; size: THREE.Vector3; rotation?: unknown }[];
  worldSpace: boolean;
  emitter: THREE.Object3D;
  renderMode?: number;
  instancingGeometry?: THREE.BufferGeometry;
};

/** Triangles of a geometry as flat xyz triples (3 vertices per triangle). */
function triangles(g: THREE.BufferGeometry): Float32Array {
  const pos = g.getAttribute('position');
  const idx = g.getIndex();
  const n = idx ? idx.count : pos.count;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = idx ? idx.getX(i) : i;
    out[i * 3] = pos.getX(v);
    out[i * 3 + 1] = pos.getY(v);
    out[i * 3 + 2] = pos.getZ(v);
  }
  return out;
}

const tris = new WeakMap<THREE.BufferGeometry, Float32Array>();
const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const a = new THREE.Vector3();
const b = new THREE.Vector3();
const c = new THREE.Vector3();

/** Projected area (pixels at 1 px per unit at distance 1) of a mesh particle: the sum of its triangles, both faces
 * counted as drawn; a triangle with a vertex in front of the near plane is skipped. */
function meshArea(t: Float32Array, model: THREE.Matrix4, camera: THREE.PerspectiveCamera, px: number): number {
  let area = 0;
  const proj = (v: THREE.Vector3, i: number): boolean => {
    v.set(t[i]!, t[i + 1]!, t[i + 2]!).applyMatrix4(model);
    const d = -v.z;
    if (d <= camera.near) return false;
    v.set((v.x / d) * px, (v.y / d) * px, 0);
    return true;
  };
  for (let i = 0; i < t.length; i += 9) {
    if (!proj(a, i) || !proj(b, i + 3) || !proj(c, i + 6)) continue;
    area += Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
  }
  return area;
}

/**
 * Sum of the projected areas of every live particle / screen area, no clipping or overlap merging. A billboard counts
 * its quad (size.x · size.y); a mesh particle counts the triangles it draws (quarks' instance transform: position,
 * rotation, size per axis), so a thin ring counts its annulus, not the square around it.
 */
export function overdrawOf(systems: OverdrawSystem[], camera: THREE.PerspectiveCamera, size: [number, number]): number {
  const [w, h] = size;
  const pxPerUnitAt1 = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const p = new THREE.Vector3();
  let area = 0;
  for (const sys of systems) {
    const g = sys.renderMode === RenderMode.Mesh ? sys.instancingGeometry : undefined;
    let t = g ? tris.get(g) : undefined;
    if (g && !t) tris.set(g, (t = triangles(g)));
    for (let i = 0; i < sys.particleNum; i++) {
      const part = sys.particles[i]!;
      if (t) {
        // quarks' mesh rotation is its own Quaternion class (quarks.core), not three's: read x, y, z, w
        const r = part.rotation as { x?: unknown; y: number; z: number; w: number } | undefined;
        if (r && typeof r.x === 'number') q.set(r.x, r.y, r.z, r.w);
        else q.identity();
        m.compose(part.position, q, part.size);
        if (!sys.worldSpace) m.premultiply(sys.emitter.matrixWorld);
        m.premultiply(camera.matrixWorldInverse);
        area += meshArea(t, m, camera, pxPerUnitAt1);
        continue;
      }
      p.copy(part.position);
      if (!sys.worldSpace) p.applyMatrix4(sys.emitter.matrixWorld);
      const dist = -p.applyMatrix4(camera.matrixWorldInverse).z;
      if (dist <= camera.near) continue;
      const k = pxPerUnitAt1 / dist;
      area += part.size.x * k * part.size.y * k;
    }
  }
  return area / (w * h);
}
