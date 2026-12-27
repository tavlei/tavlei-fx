// Only the local collection loads collection.js. Downloaded projects and
// hosted catalogs use the same reader with ordinary relative HTTP URLs.
const bundle = location.protocol === 'file:' ? globalThis.TavleiCollection : undefined;
export const local = !!bundle;

export function resource(name) {
  if (!bundle) return name;
  if (!Object.hasOwn(bundle, name)) throw Error('Missing file in the offline collection: ' + name);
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
