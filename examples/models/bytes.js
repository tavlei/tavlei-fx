export async function loadIndex() {
  if (OFFLINE) return window.tavleiIndex;
  const res = await fetch('./models.json');
  if (!res.ok) throw Error('Index unavailable');
  return res.json();
}

function localModel(id, signal) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    let data;
    window.tavleiModel = (key, base64) => {
      if (key === id) data = base64;
    };
    function cleanup() {
      script.onload = script.onerror = null;
      script.remove();
      signal.removeEventListener('abort', abort);
      window.tavleiModel = () => {};
    }
    function abort() {
      cleanup();
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, { once: true });
    script.src = './Viewer/' + id + '.js';
    script.onerror = script.onload = () => {
      cleanup();
      try {
        if (!data) throw Error('Local model unavailable');
        resolve(Uint8Array.from(atob(data), (s) => s.charCodeAt(0)));
      } catch (err) {
        reject(err);
      }
    };
    document.head.append(script);
  });
}

async function onlineModel(id, signal) {
  const res = await fetch('./glb/tavlei-' + id + '.glb.gz', { signal });
  if (!res.ok) throw Error('Model unavailable');
  return new Uint8Array(await res.arrayBuffer());
}

export async function loadModel(model, signal) {
  signal.throwIfAborted();
  if (!/^[a-z0-9-]+$/.test(model.id)) throw Error('Invalid model name');
  const data = await (OFFLINE ? localModel : onlineModel)(model.id, signal);
  signal.throwIfAborted();
  // A server may send the .gz file with Content-Encoding: gzip. In that
  // case fetch already returned the original bytes. Verify either path.
  const bytes =
    data[0] === 31 && data[1] === 139
      ? new Uint8Array(
          await new Response(
            new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')),
          ).arrayBuffer(),
        )
      : data;
  signal.throwIfAborted();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = Array.from(hash, (v) => v.toString(16).padStart(2, '0')).join('');
  if (bytes.length !== model.bytes || hex !== model.sha256) throw Error('Model changed');
  return bytes;
}
