// glTF 2.0 -> `.mesh.json` ({ positions, normals, uvs, indices }) at build time, so neither runtime reads glTF.
// Dependency-free on purpose: reads `.gltf` (data URI or sibling .bin buffers) and `.glb`; merges the primitives of
// all meshes (triangles only), ignores node transforms; missing normals become area-weighted vertex normals,
// missing uvs become zeros.
//   tsx gltf-to-mesh.ts <in.gltf|in.glb> <out.mesh.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MeshData } from '../../spec/src/semantics/meshes';

type Gltf = {
  buffers?: { uri?: string; byteLength: number }[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number }[];
  accessors?: { bufferView?: number; byteOffset?: number; componentType: number; normalized?: boolean; count: number; type: string }[];
  meshes?: { primitives: { attributes: Record<string, number>; indices?: number; mode?: number }[] }[];
};

const COMPONENTS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const SIZE: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

function loadBuffers(g: Gltf, dir: string, glbBin: Buffer | null): Buffer[] {
  return (g.buffers ?? []).map((b, i) => {
    if (!b.uri) {
      if (i === 0 && glbBin) return glbBin;
      throw new Error(`buffer ${i} has no uri and there is no GLB binary chunk`);
    }
    const m = /^data:[^,]*;base64,(.*)$/.exec(b.uri);
    return m ? Buffer.from(m[1]!, 'base64') : readFileSync(resolve(dir, decodeURIComponent(b.uri)));
  });
}

function readAccessor(g: Gltf, bufs: Buffer[], index: number): number[] {
  const a = g.accessors?.[index];
  if (!a) throw new Error(`accessor ${index} is missing`);
  const n = COMPONENTS[a.type];
  const size = SIZE[a.componentType];
  if (!n || !size) throw new Error(`accessor ${index}: unsupported type ${a.type} / component ${a.componentType}`);
  const out = new Array<number>(a.count * n).fill(0);
  if (a.bufferView === undefined) return out;
  const v = g.bufferViews![a.bufferView]!;
  const buf = bufs[v.buffer]!;
  const stride = v.byteStride ?? n * size;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  for (let i = 0; i < a.count; i++)
    for (let k = 0; k < n; k++) {
      const o = base + i * stride + k * size;
      let x: number;
      switch (a.componentType) {
        case 5126: x = buf.readFloatLE(o); break;
        case 5125: x = buf.readUInt32LE(o); break;
        case 5123: x = buf.readUInt16LE(o); if (a.normalized) x /= 65535; break;
        case 5122: x = buf.readInt16LE(o); if (a.normalized) x = Math.max(x / 32767, -1); break;
        case 5121: x = buf.readUInt8(o); if (a.normalized) x /= 255; break;
        default: x = buf.readInt8(o); if (a.normalized) x = Math.max(x / 127, -1);
      }
      out[i * n + k] = x;
    }
  return out;
}

function vertexNormals(positions: number[], indices: number[]): number[] {
  const n = new Array<number>(positions.length).fill(0);
  for (let t = 0; t + 2 < indices.length; t += 3) {
    const [a, b, c] = [indices[t]!, indices[t + 1]!, indices[t + 2]!];
    const p = (i: number, k: number) => positions[3 * i + k]!;
    const e1 = [0, 1, 2].map((k) => p(b, k) - p(a, k));
    const e2 = [0, 1, 2].map((k) => p(c, k) - p(a, k));
    const f = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
    for (const i of [a, b, c]) for (let k = 0; k < 3; k++) n[3 * i + k]! += f[k]!;
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!) || 1;
    n[i]! /= l; n[i + 1]! /= l; n[i + 2]! /= l;
  }
  return n;
}

export function gltfToMesh(data: Buffer, dir = '.'): MeshData {
  let json: Gltf;
  let bin: Buffer | null = null;
  if (data.readUInt32LE(0) === 0x46546c67) {
    // GLB: 12-byte header, then chunks (length, type, payload).
    let o = 12;
    json = {};
    while (o < data.length) {
      const len = data.readUInt32LE(o);
      const type = data.readUInt32LE(o + 4);
      const chunk = data.subarray(o + 8, o + 8 + len);
      if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
      else if (type === 0x004e4942) bin = chunk;
      o += 8 + len;
    }
  } else json = JSON.parse(data.toString('utf8'));
  const bufs = loadBuffers(json, dir, bin);
  const out: MeshData = { positions: [], normals: [], uvs: [], indices: [] };
  for (const mesh of json.meshes ?? [])
    for (const prim of mesh.primitives) {
      if ((prim.mode ?? 4) !== 4) throw new Error('only triangle primitives (mode 4) are supported');
      const pa = prim.attributes.POSITION;
      if (pa === undefined) throw new Error('primitive has no POSITION');
      const positions = readAccessor(json, bufs, pa);
      const count = positions.length / 3;
      const indices = prim.indices !== undefined ? readAccessor(json, bufs, prim.indices) : Array.from({ length: count }, (_, i) => i);
      const normals = prim.attributes.NORMAL !== undefined ? readAccessor(json, bufs, prim.attributes.NORMAL) : vertexNormals(positions, indices);
      const uvs = prim.attributes.TEXCOORD_0 !== undefined ? readAccessor(json, bufs, prim.attributes.TEXCOORD_0) : new Array<number>(count * 2).fill(0);
      const base = out.positions.length / 3;
      out.positions.push(...positions);
      out.normals.push(...normals);
      out.uvs.push(...uvs);
      out.indices.push(...indices.map((i) => i + base));
    }
  if (out.positions.length === 0) throw new Error('the glTF holds no mesh');
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [inp, outp] = process.argv.slice(2);
  if (!inp || !outp) {
    console.error('usage: tsx gltf-to-mesh.ts <in.gltf|in.glb> <out.mesh.json>');
    process.exit(2);
  }
  writeFileSync(outp, JSON.stringify(gltfToMesh(readFileSync(inp), dirname(resolve(inp)))) + '\n');
}
