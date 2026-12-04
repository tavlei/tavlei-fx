import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { gltfToMesh } from '../gltf-to-mesh';

const fixture = fileURLToPath(new URL('./fixtures/triangle.gltf', import.meta.url));

describe('gltf-to-mesh', () => {
  it('converts a one-triangle glTF', () => {
    const m = gltfToMesh(readFileSync(fixture));
    expect(m.positions).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0]);
    expect(m.normals).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    expect(m.uvs).toEqual([0, 0, 1, 0, 0, 1]);
    expect(m.indices).toEqual([0, 1, 2]);
  });

  it('computes normals and zero uvs when the file has none', () => {
    const g = JSON.parse(readFileSync(fixture, 'utf8'));
    delete g.meshes[0].primitives[0].attributes.NORMAL;
    delete g.meshes[0].primitives[0].attributes.TEXCOORD_0;
    const m = gltfToMesh(Buffer.from(JSON.stringify(g)));
    expect(m.normals).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    expect(m.uvs).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it('rejects a non-triangle primitive and an empty file', () => {
    const g = JSON.parse(readFileSync(fixture, 'utf8'));
    g.meshes[0].primitives[0].mode = 1;
    expect(() => gltfToMesh(Buffer.from(JSON.stringify(g)))).toThrow(/triangle/);
    expect(() => gltfToMesh(Buffer.from('{"asset":{"version":"2.0"}}'))).toThrow(/no mesh/);
  });
});
