export const names = ['apple', 'spruce', 'birch', 'cherry'];
export const initial = { tree: 'apple', angle: 0, time: 0 };
export const end = 2.5;
export function wrap(x) {
  return ((Math.round(x) % 360) + 360) % 360;
}
export function readState(url) {
  const params = new URL(url).searchParams;
  const number = (key, defaultValue) => {
    const s = params.get(key);
    return /^-?\d{1,5}(?:\.\d{1,6})?$/.test(s) ? Number(s) : defaultValue;
  };
  const tree = params.get('tree');
  return {
    tree: names.includes(tree) ? tree : initial.tree,
    angle: wrap(number('angle', initial.angle)),
    time: Math.min(end, Math.max(0, number('at', 0))),
  };
}
export function shareUrl({ tree, angle, time }) {
  const url = new URL('https://tavlei.github.io/tavlei-fx/guides/tree-fall/');
  url.searchParams.set('tree', tree);
  url.searchParams.set('angle', String(wrap(angle)));
  url.searchParams.set('at', time.toFixed(3));
  return url.href;
}
export function heading(x, z, previous) {
  return Math.hypot(x, z) < 0.13 ? previous : wrap((Math.atan2(-z, x) * 180) / Math.PI);
}
export function cueTimes(data) {
  const clip = data.animations.find((a) => a.name === 'Fell');
  const events = clip?.extras?.events ?? {};
  const { cut, brush, land } = events;
  if (![cut, brush, land].every(Number.isFinite) || !(0 < cut && cut < brush && brush < land && land < end))
    throw Error('Invalid contact times');
  return { cut, brush, land };
}
