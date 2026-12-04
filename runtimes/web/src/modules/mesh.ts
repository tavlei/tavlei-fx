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
      if (!r.ok) throw new Error(`mesh "${file}" not found at ${url}\nRun: npm run fx:build (publishes meshes to runtimes/web/assets)`);
      return r.json() as Promise<MeshData>;
    });
    files.set(file, p);
  }
  return p;
}

/** Geometry for a mesh ref: procedural now; a file → a quad now, `onFile(geometry)` once fetched. */
export function meshGeometry(ref: MeshRef, onFile?: (g: THREE.BufferGeometry) => void): THREE.BufferGeometry {
  if ('procedural' in ref) return meshFromData(proceduralMesh(ref));
  if (onFile && typeof fetch === 'function') loadMeshFile(ref.file).then((d) => onFile(meshFromData(d)), (e) => console.error(String(e)));
  return meshFromData(proceduralMesh({ procedural: 'quad' }));
}

export function applyMesh(params: QuarksSystemParams, em: Emitter, onFile?: (g: THREE.BufferGeometry) => void): void {
  if (em.render.mode !== 'mesh' || !em.render.mesh) return;
  params.renderMode = RenderMode.Mesh;
  params.instancingGeometry = meshGeometry(em.render.mesh, onFile);
  const r = em.rotation3d;
  if (r) params.startRotation = new EulerGenerator(toValue(r[0], DEG), toValue(r[1], DEG), toValue(r[2], DEG), 'XYZ');
}
