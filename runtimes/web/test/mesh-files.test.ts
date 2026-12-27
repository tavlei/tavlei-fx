import { afterEach, expect, it, vi } from 'vitest';
import { DefaultLoadingManager } from 'three';
import { meshGeometry, preloadMeshes } from '../src/modules/mesh';

const triangle = {
  positions: [-0.4, 0, 0, 0.4, 0, 0, 0, 1, 0],
  normals: [0, 0, 1, 0, 0, 1, 0, 0, 1],
  indices: [0, 1, 2],
  uvs: [0, 0, 1, 0, 0.5, 1],
};

afterEach(() => {
  DefaultLoadingManager.setURLModifier((url) => url);
  vi.unstubAllGlobals();
});

it('requests one shared mesh before the first emitter is constructed', async () => {
  const mesh = { file: 'meshes/preload.mesh.json' };
  const fx = { emitters: [{ render: { mesh } }, { render: {} }, { render: { mesh } }] };
  const fetchMesh = vi.fn(async () => Response.json(triangle));
  vi.stubGlobal('fetch', fetchMesh);
  DefaultLoadingManager.setURLModifier(() => 'data:application/json,fixture');
  await Promise.all([preloadMeshes(fx), preloadMeshes(fx)]);
  expect(fetchMesh).toHaveBeenCalledExactlyOnceWith('data:application/json,fixture');
  const onFile = vi.fn();
  const geometry = meshGeometry(mesh, onFile, 'tip');
  expect(geometry.getAttribute('position').count).toBe(3);
  expect(geometry.getIndex()?.count).toBe(3);
  expect(onFile).not.toHaveBeenCalled();
  expect(meshGeometry(mesh, onFile, 'tip')).toBe(geometry);
});

it('reports invalid triangle reads and accepts a subsequent valid transfer', async () => {
  const mesh = { file: 'meshes/retry.mesh.json' };
  const fx = { emitters: [{ render: { mesh } }] };
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 404 }))
      .mockResolvedValueOnce(Response.json({ ...triangle, indices: [1, 2, 12] }))
      .mockResolvedValueOnce(Response.json({ ...triangle, uvs: undefined }))
      .mockResolvedValueOnce(Response.json(triangle)),
  );
  await expect(preloadMeshes(fx)).rejects.toThrow(/not found/);
  await expect(preloadMeshes(fx)).rejects.toThrow(/indices/);
  await expect(preloadMeshes(fx)).rejects.toThrow(/arrays/);
  await preloadMeshes(fx);
  expect(meshGeometry(mesh).getAttribute('uv').count).toBe(3);
});

it('does not fetch anything for built-in meshes', async () => {
  const fetchMesh = vi.fn();
  vi.stubGlobal('fetch', fetchMesh);
  await preloadMeshes({ emitters: [{ render: { mesh: { procedural: 'quad' } } }] });
  expect(fetchMesh).not.toHaveBeenCalled();
});
