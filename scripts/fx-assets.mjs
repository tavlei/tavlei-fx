// Only the two kinds of external FXIR assets can be published or downloaded.
// Match each directory component so paths stay relative, including inside ZIPs.
export function assetMime(path) {
  if (typeof path === 'string') {
    if (/^textures\/(?:[\w-]+\/)*[\w-]+\.png$/.test(path)) return 'image/png';
    if (/^meshes\/(?:[\w-]+\/)*[\w-]+\.mesh\.json$/.test(path)) return 'application/json';
  }
  throw Error('Unexpected FXIR asset path');
}

export function assetsFor(fx) {
  const files = new Set();
  for (const { render } of fx.emitters) {
    for (const [ref, mime] of [
      [render.texture, 'image/png'],
      [render.mesh, 'application/json'],
    ]) {
      if (!ref || typeof ref !== 'object' || !('file' in ref)) continue;
      if (assetMime(ref.file) !== mime) throw Error('Incorrect FXIR asset kind');
      files.add(ref.file);
    }
  }
  return [...files];
}
