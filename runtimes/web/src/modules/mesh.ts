// FXIR `render.mode: "mesh"` → quarks RenderMode.Mesh. Procedural meshes are built from the shared definition
// (spec/src/semantics/meshes.ts, FXIR axes = three.js axes); `{ file }` meshes are `.mesh.json` files published under
// runtimes/web/assets/ and fetched once (the system draws a quad until the file arrives). `rotation3d` (degrees per
// axis) becomes an Euler start rotation.
import * as THREE from 'three';
import { EulerGenerator, RenderMode } from 'three.quarks';
import { proceduralMesh, type Emitter, type MeshData, type MeshRef } from '@tavlei-fx/spec';
import { toValue } from './values';
import { assetUrl } from '../textures';
import type { QuarksSystemParams } from '../quarks-map';

const DEG = Math.PI / 180;
const files = new Map<string, Promise<MeshData>>();

export function meshFromData(m: MeshData): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(m.normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(m.uvs, 2));
  g.setIndex(m.indices);
  return g;
}

/** Load complete geometry before constructing the first frame of a deterministic play.
 * Only cache parsed data here. Geometry UUIDs consume randomness and must be
 * allocated in emitter order, independent of the order in which HTTP completes.
 */
export async function preloadMeshes(fx: { emitters: { render: { mesh?: MeshRef } }[] }): Promise<void> {
  const refs = new Set<string>();
  for (const { render: { mesh } } of fx.emitters) if (mesh && 'file' in mesh) refs.add(mesh.file);
  await Promise.all([...refs].map(loadMeshFile));
}

const ready = new Map<string, MeshData>();

function checkedMesh(file: string, data: MeshData): MeshData {
  const valid = (a: number[]) => Array.isArray(a) && a.every(Number.isFinite);
  if (!data || !valid(data.positions) || !valid(data.uvs) || !valid(data.normals) || !valid(data.indices))
    throw Error('Invalid mesh arrays in ' + file);
  const n = data.positions.length / 3;
  if (n < 3 || !Number.isInteger(n) || data.uvs.length !== n * 2 || data.normals.length !== n * 3 ||
      !data.indices.length || data.indices.length % 3 !== 0 ||
      data.indices.some(i => !Number.isInteger(i) || i < 0 || i >= n))
    throw Error('Invalid mesh dimensions or triangle indices in ' + file);
  return data;
}

/** Register validated geometry without creating Three objects before the first play. */
export function cacheMeshData(file: string, data: MeshData): MeshData {
  const mesh = checkedMesh(file, data);
  ready.set(file, mesh);
  return mesh;
}

/** `.mesh.json` data of a `{ file }` mesh, fetched once per path. */
export function loadMeshFile(file: string): Promise<MeshData> {
  const cached = ready.get(file);
  if (cached) return Promise.resolve(cached);
  let p = files.get(file);
  if (!p) {
    const url = THREE.DefaultLoadingManager.resolveURL(assetUrl(file));
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`mesh "${file}" not found at ${url}\nRun: npm run fx:assets (copies meshes and textures to runtimes/web/assets)`);
      return r.json() as Promise<MeshData>;
    }).then(data => cacheMeshData(file, data)).catch(error => {
      files.delete(file); // allow a retry after a failed transfer
      throw error;
    });
    files.set(file, p);
  }
  return p;
}

const shared = new Map<string, THREE.BufferGeometry>();
/**
 * Quarks requires object identity to batch geometry. Always allocate in
 * emitter order first, since Three's UUIDs consume seeded random numbers.
 * Transparent layers keep their emitter keys and their established order.
 * Opaque instances share a file key. Quarks still checks material, side,
 * tile counts and layer order before combining their draw calls.
 */
function canonical(key: string, g: THREE.BufferGeometry): THREE.BufferGeometry {
  const first = shared.get(key);
  if (first) {
    g.dispose();
    return first;
  }
  shared.set(key, g);
  return g;
}

/** Resolve geometry synchronously if possible, otherwise replace a quad on load.
 * An omitted identity returns uncached geometry. A null identity shares a
 * depth-writing file across emitter IDs without colliding with any string ID.
 */
export function meshGeometry(ref: MeshRef, onFile?: (g: THREE.BufferGeometry) => void, emitter?: string | null): THREE.BufferGeometry {
  const one = (key: string, g: THREE.BufferGeometry) => (emitter === undefined ? g : canonical(JSON.stringify([emitter, key]), g));
  if ('procedural' in ref) return one(JSON.stringify(ref), meshFromData(proceduralMesh(ref)));
  const mesh = ready.get(ref.file);
  if (mesh) return one(`file:${ref.file}`, meshFromData(mesh));
  if (onFile && typeof fetch === 'function')
    loadMeshFile(ref.file).then((d) => onFile(one(`file:${ref.file}`, meshFromData(d))), (e) => console.error(String(e)));
  return one('quad', meshFromData(proceduralMesh({ procedural: 'quad' })));
}

export function applyMesh(params: QuarksSystemParams, em: Emitter, onFile?: (g: THREE.BufferGeometry) => void): void {
  if (em.render.mode !== 'mesh' || !em.render.mesh) return;
  params.renderMode = RenderMode.Mesh;
  const share = em.render.blend === 'opaque' && 'file' in em.render.mesh;
  params.instancingGeometry = meshGeometry(em.render.mesh, onFile, share ? null : em.id);
  const r = em.rotation3d;
  if (r) params.startRotation = new EulerGenerator(toValue(r[0], DEG), toValue(r[1], DEG), toValue(r[2], DEG), 'XYZ');
}
