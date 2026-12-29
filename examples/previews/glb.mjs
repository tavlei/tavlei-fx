// Buffer views and chunks in GLB 2.0 are four-byte aligned. Accessors
// describe the actual data and leave padding out of the element count.
const pad = (n) => Math.ceil(n / 4) * 4;
function finish(doc, chunks, length) {
  doc.buffers = [{ byteLength: length }];
  const json = new TextEncoder().encode(JSON.stringify(doc)),
    end = 20 + pad(json.length);
  const bytes = new Uint8Array(end + 8 + pad(length)),
    view = new DataView(bytes.buffer);
  const put = (offset, n) => view.setUint32(offset, n, true);
  put(0, 0x46546c67);
  put(4, 2);
  put(8, bytes.length);
  put(12, end - 20);
  put(16, 0x4e4f534a);
  bytes.set(json, 20);
  bytes.fill(32, 20 + json.length, end);
  put(end, pad(length));
  put(end + 4, 0x004e4942);
  chunks.forEach((chunk, i) => bytes.set(chunk, end + 8 + doc.bufferViews[i].byteOffset));
  return bytes;
}

// The preview renderer can reuse corners. A published GLB may already
// have one vertex per corner in triangle order. Only tagged web copies
// need expanding to reproduce those downloads byte for byte.
export function glbMesh(mesh) {
  if (mesh.glbOrder !== 'corners') return mesh;
  const { positions, normals, uvs, indices } = mesh;
  const n = positions?.length / 3;
  if (
    !Number.isInteger(n) ||
    n < 3 ||
    n > 65535 ||
    !Array.isArray(indices) ||
    indices.length <= n ||
    indices.length > 65535 ||
    indices.length % 3 ||
    !indices.every((i) => Number.isInteger(i) && i >= 0 && i < n) ||
    ![positions, normals, uvs].every((a) => Array.isArray(a) && a.every(Number.isFinite)) ||
    normals.length !== n * 3 ||
    uvs.length !== n * 2
  )
    throw Error('Invalid packed GLB mesh');
  function corners(values, size) {
    const result = new Array(indices.length * size);
    for (let i = 0; i < indices.length; i++) {
      const start = indices[i] * size;
      for (let j = 0; j < size; j++) result[i * size + j] = values[start + j];
    }
    return result;
  }
  return {
    positions: corners(positions, 3),
    normals: corners(normals, 3),
    uvs: corners(uvs, 2),
    indices: indices.map((_, i) => i),
  };
}

// Callers own scene nodes, materials and animations. Keep binary layout common to both readers.
export function glbBuffers(doc) {
  const check = (v, label) => {
    if (!v) throw Error('Invalid GLB ' + label);
  };
  let length = 0;
  const chunks = [];
  function buffer(array, target) {
    length = pad(length);
    const data = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    const id =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: length,
        byteLength: data.byteLength,
        ...(target ? { target } : {}),
      }) - 1;
    length += data.byteLength;
    chunks.push(data);
    return id;
  }
  function accessor(data, dim, target, limits = false) {
    check(data.length > 0 && data.length % dim === 0 && data.every(Number.isFinite), 'attribute');
    const indices = target === 34963;
    const values = indices ? new Uint16Array(data) : new Float32Array(data);
    const item = {
      bufferView: buffer(values, target),
      componentType: indices ? 5123 : 5126,
      type: dim === 1 ? 'SCALAR' : 'VEC' + dim,
      count: values.length / dim,
    };
    if (limits) {
      item.min = Array(dim).fill(Infinity);
      item.max = Array(dim).fill(-Infinity);
      values.forEach((v, i) => {
        const j = i % dim;
        item.min[j] = Math.min(v, item.min[j]);
        item.max[j] = Math.max(v, item.max[j]);
      });
    }
    return doc.accessors.push(item) - 1;
  }
  return { buffer, accessor, finish: () => finish(doc, chunks, length) };
}
