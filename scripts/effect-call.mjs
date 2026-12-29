// Only validated definitions and known event keys may supply snippet tokens.
import { gameEvent, statusEffect as isStatus, followsActor as attached, anchorHint } from './game-events.mjs';

export function callFor(row, element, trigger) {
  const event = gameEvent(row, trigger);
  const ref = "'" + row.id + ':' + element + "'",
    style = "style: '" + row.style + "'";
  if (isStatus(row)) {
    const duration = event ? 'durationSeconds' : '3';
    return 'const handle = fx.status(target, ' + ref + ', { seconds: ' + duration + ', ' + style + ' })';
  }
  if (row.lifecycle !== 'one_shot') {
    const anchor = attached(row) ? 'target' : (event?.at ?? JSON.stringify(row.from));
    return 'const handle = fx.loop(' + ref + ', ' + anchor + ', { ' + style + ' })';
  }
  const pos = row.single
    ? 'at: ' + (event?.at ?? JSON.stringify(row.from))
    : 'from: ' + (event?.from ?? JSON.stringify(row.from)) + ', to: ' + (event?.to ?? JSON.stringify(row.to));
  return 'fx.play(' + ref + ', { ' + pos + ', ' + style + ' })';
}

export function endCall(row) {
  if (row.lifecycle === 'one_shot') return;
  return isStatus(row) ? 'handle.remove()' : 'handle.stop()';
}

// A Unity example is called from a MonoBehaviour. Use the Transform overload
// for a moving target, and the Vector3 overload for a point in the world.
export function unityExample(row, element, trigger) {
  const event = gameEvent(row, trigger);
  const args = 'element: "' + element + '", style: "' + row.style + '"';
  const id = '"' + row.id + '"';
  if (isStatus(row)) {
    const duration = event ? 'durationSeconds' : '3f';
    return {
      source: 'var handle = Fx.Status(transform, ' + id + ', seconds: ' + duration + ', ' + args + ');',
      cleanup: 'handle.Remove();',
    };
  }
  if (row.lifecycle !== 'one_shot')
    return {
      source: 'var handle = Fx.Loop(' + id + ', ' + (event?.at ?? 'transform') + ', ' + args + ');',
      cleanup: 'handle.Stop();',
    };
  if (event?.live) {
    const anchors = 'from: ' + event.from + ', to: ' + event.to;
    return { source: 'Fx.Play(' + id + ', ' + anchors + ', ' + args + ');' };
  }
  const position = row.single
    ? (event?.at ?? 'transform.position')
    : event?.from
      ? event.from + ', ' + event.to
      : 'from: transform, to: target';
  return { source: 'Fx.Play(' + id + ', ' + position + ', ' + args + ');' };
}

function snippetFor(row, element, engine, trigger) {
  return engine === 'unity'
    ? unityExample(row, element, trigger)
    : { source: callFor(row, element, trigger), cleanup: endCall(row) };
}

export function agentTask(row, element, engine, trigger, moduleFile) {
  if (moduleFile && (engine !== 'three' || !/^tavlei-[a-z0-9-]+\.mjs$/.test(moduleFile)))
    throw Error('Expected a downloaded three.js module');
  const unity = engine === 'unity';
  const event = gameEvent(row, trigger);
  const snippet = snippetFor(row, element, engine, trigger);
  const game = unity ? 'Unity 6 URP' : 'three.js';
  const setup = moduleFile
    ? [
        'Use the supplied ' + moduleFile + ' in the existing project. It includes its runtime and assets.',
        'Check three@0.187.0 compatibility. Keep the game’s dependencies and asset loader intact.',
        'Initialize once for this scene, adjusting the import path to the local file.',
        "import { createFx } from './" + moduleFile + "'",
        'const fx = await createFx({ scene, camera, renderer })',
        'Call fx.update(dt) once per frame in seconds before rendering. On scene teardown call fx.dispose().',
      ].join('\n')
    : unity
      ? 'Verify URP and com.tavlei.fx. Use Tavlei.Fx in a MonoBehaviour. The driver advances effects automatically.'
      : 'Reuse the current scene, renderer and frame loop. Call fx.update(dt) once per frame in seconds. Keep existing registry entries and serve the selected assets.';
  const lines = [
    'Add ' + row.id + ':' + element + ' (' + row.style + ') to my ' + game + ' game using Tavlei FX.',
    ...(moduleFile
      ? []
      : [
          'Read https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx for installation and API details.',
        ]),
    'Connect the effect to the existing gameplay event. Leave damage and collision logic unchanged.',
    setup,
  ];
  if (event) lines.push(event.task);
  if (attached(row))
    lines.push(
      unity
        ? 'Run the component on the child Transform at the attachment point. Keep one loop per actor.'
        : 'Use the child Object3D at the attachment point as target. Keep one loop per actor.',
    );
  else if (!event) lines.push('Adapt the anchors to the game.');
  const hint = anchorHint(event, engine);
  if (hint) lines.push(hint);
  lines.push(snippet.source);
  if (row.id === 'aura/wings')
    lines.push('Place the attachment on the player’s back. Test takeoff, landing and cancellation.');
  if (isStatus(row) && !event) lines.push('Use the affected unit. Match its actual status duration.');
  if (snippet.cleanup) lines.push('When the effect ends, clean up with ' + snippet.cleanup);
  lines.push('Test the event twice. Check for missing assets and lingering effects.');
  return lines.join('\n');
}

// Both the CLI and the static gameplay endpoint return these exact calls.
// Pass a resolved gameEvent so free text never reaches a shared URL.
export function gameplayFor(row, element, event) {
  const link = new URL('https://tavlei.github.io/tavlei-fx/');
  link.searchParams.set('fx', row.id + ':' + element);
  link.searchParams.set('style', row.style);
  link.searchParams.set('event', event.key);
  return {
    event: event.key,
    task: event.task,
    three: exampleText(row, element, 'three', event.key),
    unity: exampleText(row, element, 'unity', event.key),
    link: link.href,
  };
}

// Keep any teardown instruction commented so pasting the snippet into a
// trigger never stops the effect in the frame that started it.
export function exampleText(row, element, engine, trigger) {
  const { source, cleanup } = snippetFor(row, element, engine, trigger);
  const event = gameEvent(row, trigger);
  const hint = anchorHint(event, engine);
  const actor = engine === 'three' && attached(row) ? '// target is a child Object3D on the actor.' : '';
  return [actor, hint, source, cleanup && '// On teardown, call ' + cleanup].filter(Boolean).join('\n');
}
