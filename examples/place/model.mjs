// Local files are read directly. This viewer accepts a conservative subset
// of glTF 2.0 with one BIN chunk and no resources at external URLs.
export const maxBytes = 32 * 1024 * 1024;
const check = (yes, message = 'Choose a self-contained glTF 2.0 binary (.glb).') => {
  if (!yes) throw new RangeError(message);
};
function size(image, mime) {
  if (mime === 'image/png') {
    check(image.byteLength >= 24 && image.getUint32(0) === 0x89504e47 && image.getUint32(12) === 0x49484452);
    return [image.getUint32(16), image.getUint32(20)];
  }
  check(mime === 'image/jpeg', 'Use embedded PNG or JPEG textures.');
  check(image.byteLength > 10 && image.getUint16(0) === 0xffd8);
  let pos = 2;
  while (pos + 9 < image.byteLength && image.getUint8(pos) === 255) {
    const type = image.getUint8(pos + 1);
    if (type === 255) {
      pos++;
      continue;
    }
    if ([0xc0, 0xc1, 0xc2].includes(type)) return [image.getUint16(pos + 7), image.getUint16(pos + 5)];
    if (type === 0xda) break;
    const length = image.getUint16(pos + 2);
    check(length >= 2);
    pos += length + 2;
  }
  throw new RangeError('Use a PNG or a baseline or progressive JPEG.');
}

export function inspectModel(buffer) {
  check(buffer instanceof ArrayBuffer && buffer.byteLength >= 48 && buffer.byteLength <= maxBytes);
  const view = new DataView(buffer);
  const u32 = (p) => view.getUint32(p, true);
  check(u32(0) === 0x46546c67 && u32(4) === 2 && u32(8) === buffer.byteLength && u32(16) === 0x4e4f534a);
  const length = u32(12);
  const bin = 28 + length;
  check(
    length <= 4 * 1024 * 1024 && length % 4 === 0 && bin <= buffer.byteLength && u32(bin - 4) === 0x004e4942,
  );
  const available = u32(bin - 8);
  check(bin + available === buffer.byteLength && available % 4 === 0);
  const data = JSON.parse(
    new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(buffer, 20, length)),
  );
  check(data.asset?.version === '2.0' && data.buffers?.length === 1);
  const only = data.buffers[0];
  check(
    !('uri' in only) &&
      Number.isInteger(only.byteLength) &&
      only.byteLength > 0 &&
      only.byteLength <= available,
  );
  const whole = (n) => Number.isSafeInteger(n) && n >= 0;
  const small = 'Use a smaller model with fewer meshes or textures.';
  const supported = 'Export a GLB without mesh compression, GPU instancing or external resources.';
  const allowed = ['KHR_materials_unlit', 'KHR_texture_transform', 'KHR_mesh_quantization'];
  for (const key of data.extensionsRequired ?? []) check(allowed.includes(key), supported);
  for (const key of data.extensionsUsed ?? []) check(!/draco|meshopt|basisu|instancing/.test(key), supported);
  check(
    data.bufferViews?.length <= 12000 && data.nodes?.length <= 3000 && data.meshes?.length <= 2048,
    small,
  );
  const span = (box) => {
    check(
      box.buffer === 0 &&
        whole(box.byteOffset ?? 0) &&
        whole(box.byteLength) &&
        (box.byteOffset ?? 0) + box.byteLength <= only.byteLength &&
        !box.extensions?.EXT_meshopt_compression,
    );
  };
  for (const box of data.bufferViews) span(box);
  let pixels = 0;
  check((data.images?.length ?? 0) <= 48, small);
  for (const image of data.images ?? []) {
    check(
      !('uri' in image) && whole(image.bufferView),
      'Pack all image files into the GLB before opening it.',
    );
    const box = data.bufferViews[image.bufferView];
    check(box);
    const [w, h] = size(new DataView(buffer, bin + (box.byteOffset ?? 0), box.byteLength), image.mimeType);
    pixels += w * h;
    check(w > 0 && h > 0 && w <= 4096 && h <= 4096 && pixels <= 32000000, small);
  }
  let count = 0;
  for (const attr of data.accessors ?? []) {
    check(whole(attr.count) && attr.count <= 3500000, small);
    count += attr.count;
  }
  check(count <= 12000000, small);
  let work = 0;
  const seen = new Set();
  function visit(index, depth) {
    const node = data.nodes[index];
    check(whole(index) && node && depth <= 64 && !seen.has(index), 'Check the model hierarchy.');
    seen.add(index);
    check(!node.extensions?.EXT_mesh_gpu_instancing, supported);
    if (node.mesh != null) {
      check(whole(node.mesh) && data.meshes[node.mesh]);
      for (const part of data.meshes[node.mesh].primitives) {
        check(!part.extensions?.KHR_draco_mesh_compression, supported);
        work += data.accessors[part.indices ?? part.attributes.POSITION].count;
        check(work <= 5000000, small);
      }
    }
    for (const child of node.children ?? []) visit(child, depth + 1);
  }
  for (const scene of data.scenes ?? []) {
    seen.clear();
    for (const root of scene.nodes ?? []) visit(root, 0);
  }
  check(work > 0, 'The GLB needs a scene with visible geometry.');
}
