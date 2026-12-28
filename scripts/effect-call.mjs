// All outputs use a resolved catalog row. Neither free text nor a URL
// parameter is copied into executable code or into the agent instructions.
const isStatus = (row) => row.lifecycle === 'compound' && row.id.startsWith('status/');
// A position is a snapshot. A loop authored only for a unit or caster
// needs the live attachment on that actor. Mixed point/unit effects can
// still use the example placement from the preview rig.
const attached = (row) =>
  row.lifecycle !== 'one_shot' && !isStatus(row) &&
  row.attach?.length === 1 && ['unit', 'caster'].includes(row.attach[0]);

export function callFor(row, element) {
  const ref = "'" + row.id + ':' + element + "'",
    style = "style: '" + row.style + "'";
  if (isStatus(row)) return 'const handle = fx.status(target, ' + ref + ', { seconds: 3, ' + style + ' })';
  if (row.lifecycle !== 'one_shot') {
    const anchor = attached(row) ? 'target' : JSON.stringify(row.from);
    return 'const handle = fx.loop(' + ref + ', ' + anchor + ', { ' + style + ' })';
  }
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
    attached(row)
      ? unity
        ? 'Run the component on the child Transform at the attachment point. Keep one loop per actor.'
        : 'Use the child Object3D at the attachment point as target. Keep one loop per actor.'
      : 'Adapt the anchors to the game.',
    snippet.source,
  ];
  if (row.id === 'aura/wings') lines.push('Place the attachment on the player’s back. Test takeoff, landing and cancellation.');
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
  const hint = engine === 'three' && attached(row) ? '// target is a child Object3D on the actor.\n' : '';
  return cleanup ? hint + source + '\n// On teardown, call ' + cleanup : source;
}
