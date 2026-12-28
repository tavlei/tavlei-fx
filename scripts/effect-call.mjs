// All outputs use a resolved catalog row. Neither free text nor a URL
// parameter is copied into executable code or into the agent instructions.
const isStatus = (row) => row.lifecycle === 'compound' && row.id.startsWith('status/');
export function callFor(row, element) {
  const ref = "'" + row.id + ':' + element + "'",
    style = "style: '" + row.style + "'";
  if (isStatus(row)) return 'const handle = fx.status(target, ' + ref + ', { seconds: 3, ' + style + ' })';
  if (row.lifecycle !== 'one_shot')
    return 'const handle = fx.loop(' + ref + ', ' + JSON.stringify(row.from) + ', { ' + style + ' })';
  const pos = row.single
    ? 'at: ' + JSON.stringify(row.from)
    : 'from: ' + JSON.stringify(row.from) + ', to: ' + JSON.stringify(row.to);
  return 'fx.play(' + ref + ', { ' + pos + ', ' + style + ' })';
}

export function endCall(row) {
  if (row.lifecycle === 'one_shot') return;
  return isStatus(row) ? 'handle.remove()' : 'handle.stop()';
}

// A Unity example is called from a MonoBehaviour. Use the Transform overload
// for a moving target, and the Vector3 overload for a point in the world.
export function unityExample(row, element) {
  const args = 'element: "' + element + '", style: "' + row.style + '"';
  const id = '"' + row.id + '"';
  if (isStatus(row))
    return {
      source: 'var handle = Fx.Status(transform, ' + id + ', seconds: 3f, ' + args + ');',
      cleanup: 'handle.Remove();',
    };
  if (row.lifecycle !== 'one_shot')
    return {
      source: 'var handle = Fx.Loop(' + id + ', transform, ' + args + ');',
      cleanup: 'handle.Stop();',
    };
  const position = row.single ? 'transform.position' : 'from: transform, to: target';
  return { source: 'Fx.Play(' + id + ', ' + position + ', ' + args + ');' };
}

export function agentTask(row, element, engine) {
  const unity = engine === 'unity';
  const snippet = unity
    ? unityExample(row, element)
    : { source: callFor(row, element), cleanup: endCall(row) };
  const game = unity ? 'Unity 6 URP' : 'three.js';
  const setup = unity
    ? 'Verify URP and com.tavlei.fx. Use Tavlei.Fx in a MonoBehaviour. The driver advances effects automatically.'
    : 'Reuse the current scene, renderer and frame loop. Call fx.update(dt) once per frame in seconds. Keep existing registry entries and serve the selected assets.';
  const lines = [
    'Add ' + row.id + ':' + element + ' (' + row.style + ') to my ' + game + ' game using Tavlei FX.',
    'Read https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx for installation and API details.',
    'Connect the effect to the existing gameplay event. Leave damage and collision logic unchanged.',
    setup,
    'Adapt the anchors to the game:',
    snippet.source,
  ];
  if (isStatus(row)) lines.push('Use the affected unit. Match its actual status duration.');
  if (snippet.cleanup) lines.push('When the effect ends, clean up with ' + snippet.cleanup);
  lines.push('Test the event twice. Check for missing assets and lingering effects.');
  return lines.join('\n');
}

// Keep any teardown instruction commented so pasting the snippet into a
// trigger never stops the effect in the frame that started it.
export function exampleText(row, element, engine) {
  const { source, cleanup } =
    engine === 'unity'
      ? unityExample(row, element)
      : { source: callFor(row, element), cleanup: endCall(row) };
  return cleanup ? source + '\n// On teardown, call ' + cleanup : source;
}
