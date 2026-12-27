// Only the local collection loads collection.js. Downloaded projects and
// hosted catalogs use the same reader with ordinary relative HTTP URLs.
const bundle = location.protocol === 'file:' ? globalThis.TavleiCollection : undefined;
export const local = !!bundle;

// The hosted gallery skips this path. Offline, two quick selections might
// request the same texture. A cancelled selection must not cancel that load.
const pending = new Map();
export function prepareResource(name) {
  if (!local || typeof bundle[name] === 'string') return;
  if (pending.has(name)) return pending.get(name);
  const slot = bundle[name];
  if (!Number.isSafeInteger(slot) || slot < 0) throw Error('Missing offline entry: ' + name);
  const task = new Promise((resolve, reject) => {
    const part = document.createElement('script');
    const finish = () => {
      part.remove();
      if (typeof bundle[name] === 'string') resolve();
      else reject(Error('Extract the complete archive. Cannot load ' + name));
    };
    part.onload = part.onerror = finish;
    part.src = './assets/parts/' + slot + '.js';
    document.head.append(part);
  }).finally(() => pending.delete(name));
  pending.set(name, task);
  return task;
}

export function resource(name) {
  if (!bundle) return name;
  if (!Object.hasOwn(bundle, name) || typeof bundle[name] !== 'string')
    throw Error('Missing file in the offline collection: ' + name);
  return bundle[name];
}

export function mapAssets(manager) {
  if (!local) return;
  const root = new URL('assets/', document.baseURI).href;
  manager.setURLModifier((url) => {
    if (url.startsWith(root)) return resource('assets/' + url.slice(root.length));
    if (url.startsWith('data:')) return url;
    throw Error('Unexpected resource in the offline collection');
  });
}
