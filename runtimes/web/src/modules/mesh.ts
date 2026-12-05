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

/** `.mesh.json` data of a `{ file }` mesh, fetched once per path. */
export function loadMeshFile(file: string): Promise<MeshData> {
  let p = files.get(file);
  if (!p) {
    const url = assetUrl(file);
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`mesh "${file}" not found at ${url}\nRun: npm run fx:assets (copies meshes and textures to runtimes/web/assets)`);
      return r.json() as Promise<MeshData>;
    });
    files.set(file, p);
  }
  return p;
}

const shared = new Map<string, THREE.BufferGeometry>();
/**
 * The first geometry built for `key` (emitter id + mesh ref). Every call still builds its own (three draws a random
 * uuid per geometry, and pinned renders depend on the number of draws) and then takes the shared one: quarks batches
 * systems only when their geometry is the same object, so the same emitter of many plays draws in one batch. The
 * emitter id is in the key so that the emitters of one play keep their own batches, as before sharing (equal meshes
 * of two emitters in one batch would change the draw order of a single play).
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

/** Geometry for a mesh ref: procedural now; a file → a quad now, `onFile(geometry)` once fetched. With `emitter`, the
 * same emitter and ref give the same geometry object (shared batches across plays). */
export function meshGeometry(ref: MeshRef, onFile?: (g: THREE.BufferGeometry) => void, emitter?: string): THREE.BufferGeometry {
  const one = (key: string, g: THREE.BufferGeometry) => (emitter === undefined ? g : canonical(JSON.stringify([emitter, key]), g));
  if ('procedural' in ref) return one(JSON.stringify(ref), meshFromData(proceduralMesh(ref)));
  if (onFile && typeof fetch === 'function')
    loadMeshFile(ref.file).then((d) => onFile(one(`file:${ref.file}`, meshFromData(d))), (e) => console.error(String(e)));
  return one('quad', meshFromData(proceduralMesh({ procedural: 'quad' })));
}

export function applyMesh(params: QuarksSystemParams, em: Emitter, onFile?: (g: THREE.BufferGeometry) => void): void {
  if (em.render.mode !== 'mesh' || !em.render.mesh) return;
  params.renderMode = RenderMode.Mesh;
  params.instancingGeometry = meshGeometry(em.render.mesh, onFile, em.id);
  const r = em.rotation3d;
  if (r) params.startRotation = new EulerGenerator(toValue(r[0], DEG), toValue(r[1], DEG), toValue(r[2], DEG), 'XYZ');
}
