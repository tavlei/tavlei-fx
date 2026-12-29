// This entry runs inside ONE downloaded ES module. The payload and the
// runtime share a module scope. Nothing is attached to the host's window.
import { LoadingManager, TextureLoader } from 'three';
import { createFxWithRegistry, createRegistry } from '../../../runtimes/web/src/api';
import { cacheFileTexture } from '../../../runtimes/web/src/textures';
import { cacheMeshData } from '../../../runtimes/web/src/modules/mesh';

const { effect, element, images, meshes, provenance } = __TAVLEI_EFFECT__;
export const ref = effect.id + ':' + element;
export const style = effect.style;
export { provenance };
const registry = createRegistry({ [effect.id + '/' + style]: effect });
let loading;

async function prepare() {
  for (const [path, data] of Object.entries(meshes)) cacheMeshData(path, data);
  // A game's loading manager may rewrite or block URLs. Use a private one
  // and decode the embedded images before the first burst, even for loops.
  const loader = new TextureLoader(new LoadingManager());
  const decoded = await Promise.all(
    Object.entries(images).map(async ([path, src]) => [path, await loader.loadAsync(src)]),
  );
  for (const [path, texture] of decoded) cacheFileTexture(path, texture);
}

export async function createFx({ scene, camera, renderer }) {
  loading ??= prepare().catch((error) => {
    loading = undefined;
    throw error;
  });
  await loading;
  return createFxWithRegistry({ scene, camera, renderer, registry });
}
