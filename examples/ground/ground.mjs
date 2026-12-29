// A scrub position is a 60 Hz frame. Parse only values that the controls
// can reproduce, including when opening a lesson from an offline archive.
export const defaultScene = Object.freeze({
  degrees: 26,
  frame: 36,
  obstruction: true,
  compare: 'coplanar',
  element: 'ice',
});
export const palettes = ['ice', 'fire', 'arcane'];
export const maxFrame = 84;
export const tiltRange = [9, 70];
const bounded = (q, key, lo, hi, fallback) => {
  const v = q.get(key);
  if (!v || !/^\d{1,3}$/.test(v)) return fallback;
  return Math.min(hi, Math.max(lo, Number(v)));
};

export function settings(search) {
  const q = new URLSearchParams(search);
  return {
    degrees: bounded(q, 'angle', ...tiltRange, defaultScene.degrees),
    frame: bounded(q, 'frame', 0, maxFrame, defaultScene.frame),
    obstruction: q.get('ledge') !== '0',
    compare: q.get('compare') === 'through' ? 'through' : 'coplanar',
    element: palettes.includes(q.get('element')) ? q.get('element') : defaultScene.element,
  };
}
export function sceneUrl(state) {
  const q = new URLSearchParams();
  if (state.degrees !== defaultScene.degrees) q.set('angle', String(state.degrees));
  if (state.frame !== defaultScene.frame) q.set('frame', String(state.frame));
  if (!state.obstruction) q.set('ledge', '0');
  if (state.compare === 'through') q.set('compare', state.compare);
  if (state.element !== defaultScene.element) q.set('element', state.element);
  const params = q.toString();
  return 'https://tavlei.github.io/tavlei-fx/guides/ground-contact/' + (params ? '?' + params : '');
}
export const depthCode = [
  'material.depthTest = true',
  'material.depthWrite = false',
  'material.polygonOffset = true',
  'material.polygonOffsetFactor = -0.25',
  'material.polygonOffsetUnits = -2',
].join('\n');
export function snippet(element) {
  if (!palettes.includes(element)) throw Error('Unknown ring');
  return [
    '// Once at ground contact',
    "fx.play('nova/ring:" + element + "', {",
    '  at: landingPoint,',
    "  style: 'toon',",
    '})',
  ].join('\n');
}
export function request(element) {
  return [
    'With the tavlei-fx skill, add ' +
      (element === 'fire' ? 'a ' : 'an ') +
      element +
      ' landing ring in our three.js game.',
    'Call nova/ring:' +
      element +
      ' with style toon once as the character goes from airborne to grounded. Use the contact point on the floor in world coordinates.',
    'Keep the game in charge of collisions and damage. Reuse the effect manager, update it in seconds and dispose it with the scene.',
    'Check a low and an overhead view. The transparent ring should remain visible on a level floor and be hidden by solid geometry above it. Tavlei FX handles the depth offset for horizontal particles. Leave depth testing on.',
    'Test two consecutive jumps and check that no particles survive the effect.',
  ].join(' ');
}
