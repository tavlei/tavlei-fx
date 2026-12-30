// The same plain JSON index drives the downloadable finder and the web player.
const lower = (text) => text.normalize('NFKC').toLowerCase().replaceAll('ё', 'е');
const words = (text) =>
  lower(text)
    .replace(/[_./-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

export function matches(model, query, clip = '', collection = '') {
  if (collection && model.collection !== collection) return false;
  if (clip && !model.clips.some((a) => a.name === clip)) return false;
  const fields = [
    model.file,
    model.collection,
    model.title,
    model.ru,
    ...model.aliases,
    ...model.sockets,
    ...model.clips.flatMap((a) => [a.name, ...Object.keys(a.events)]),
    ...model.studies.map((s) => s.slug),
  ];
  const haystack = words(fields.join(' ')).join(' ');
  return words(query).every((term) => haystack.includes(term));
}

export function selectClip(model, requested) {
  const names = [requested, 'Serve', 'Fire', 'Trigger', 'Upgrade', 'Ride', 'Idle', 'Patrol', 'Fly'];
  return names.map((name) => model.clips.find((a) => a.name === name)).find(Boolean) ?? model.clips[0];
}

export function still(clip, at) {
  if (at != null && at !== '' && Number.isFinite(Number(at)))
    return Math.min(clip.seconds, Math.max(0, Number(at)));
  const event =
    clip.events.collect ??
    clip.events.power ??
    clip.events.arrive ??
    clip.events.hit ??
    clip.events.release ??
    clip.events.trigger;
  if (event !== undefined) return event;
  const fraction = {
    Build: 0.97,
    Break: 0.12,
    Fell: 0.23,
    Deploy: 0.9,
    Pack: 0.15,
    Reset: 0.35,
    Takeoff: 0.48,
    Open: 0.54,
    Cook: 0.68,
    Hit: 0.22,
  }[clip.name];
  return Math.round((fraction ?? 0.3) * clip.seconds * 1000) / 1000;
}

export function permalink(model, clip, time, ru) {
  const url = new URL('https://tavlei.github.io/tavlei-fx/models/');
  url.searchParams.set('model', model.id);
  url.searchParams.set('clip', clip.name);
  url.searchParams.set('at', time.toFixed(3));
  if (ru) url.searchParams.set('lang', 'ru');
  return url.href;
}

export function task(model, clip, time, ru) {
  const socket = model.sockets[0];
  const event = Object.entries(clip.events).find(([, v]) => Math.abs(v - time) < 0.0005)?.[0];
  const cue = event ? ' (' + event + ')' : '';
  const link = permalink(model, clip, time, ru);
  const sample = time.toFixed(3);
  return (
    (ru
      ? 'При необходимости распакуй файл Tavlei FX. Импортируй ' +
        model.file +
        ' в текущую сцену. Сохрани названия узлов и анимаций. ' +
        'Включи «' +
        clip.name +
        '» с начала и проверь позу на ' +
        sample +
        ' с' +
        cue +
        '. ' +
        (socket ? 'Получи позицию узла «' + socket + '» в мировых координатах в этот момент. ' : '') +
        'Сверь с примером и добавь проверку, что клип загружается.'
      : 'Decompress the Tavlei FX file if needed. Import ' +
        model.file +
        ' into the current scene. Keep node and clip names. ' +
        'Play ' +
        clip.name +
        ' from the start and check the pose at ' +
        sample +
        ' s' +
        cue +
        '. ' +
        (socket ? 'Read the world position of the node named ' + socket + ' at that instant. ' : '') +
        'Compare with the reference and add a check that the clip loads.') +
    '\n' +
    link +
    '\n' +
    model.gzip +
    '\nSHA-256 (GLB) ' +
    model.sha256
  );
}

// A fixed pose lets a developer reproduce the exact frame from a link.
export function snippet(model, clip, time) {
  const socket = model.sockets[0];
  return [
    "import * as THREE from 'three';",
    "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';",
    '',
    'export async function showPose(scene) {',
    "  const file = new URL('./" + model.file + "', import.meta.url);",
    '  const gltf = await new GLTFLoader().loadAsync(file.href);',
    "  const clip = THREE.AnimationClip.findByName(gltf.animations, '" + clip.name + "');",
    "  if (!clip) throw Error('Missing clip " + clip.name + "');",
    '  scene.add(gltf.scene);',
    '  const mixer = new THREE.AnimationMixer(gltf.scene);',
    '  const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1);',
    '  action.clampWhenFinished = true;',
    '  action.play();',
    '  action.paused = true;',
    '  action.time = Math.min(' + time.toFixed(3) + ', clip.duration);',
    '  mixer.update(0);',
    ...(socket
      ? [
          "  const socket = gltf.scene.getObjectByName('" + socket + "');",
          "  if (!socket) throw Error('Missing " + socket + "');",
          '  const point = socket.getWorldPosition(new THREE.Vector3());',
          '  return { root: gltf.scene, mixer, action, point };',
        ]
      : ['  return { root: gltf.scene, mixer, action };']),
    '}',
  ].join('\n');
}
