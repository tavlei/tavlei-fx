export const towers = [
  ['koi-spout', 'Koi spout', 'Карп-водомёт', -26, '#79fff1'],
  ['acorn-sling', 'Acorn sling', 'Жёлудевая катапульта', 32, '#ddff68'],
  ['prism-spire', 'Prism spire', 'Ледяной шпиль', -14, '#a7eaff'],
  ['storm-belfry', 'Storm belfry', 'Грозовая колокольня', 21, '#e6a2ff'],
];
export const targets = [
  ['clack-crab', 'Tin crab', 'Жестяной краб', -19],
  ['spring-ram', 'Spring ram', 'Баран на пружинах', -31],
  ['puffer-blimp', 'Puffer blimp', 'Рыба-дирижабль', 34],
  ['copper-snail', 'Copper snail', 'Медная улитка', 39],
];
export const models = [...towers, ...targets];
export const g = 14;
export function placement(model, heading, entry) {
  model.scene.rotation.y = heading - (entry[3] * Math.PI) / 180;
}
// A straight rail with constant speed. The painted mark also moves relative
// to this root in Patrol. The sample uses the complete animated transform.
export function placeTarget(root, t) {
  root.position.set(3.768 - 0.929 * t, 0.364, -2.084 + 1.424 * t);
}

// Fixed scale and orientation for the sample map, in world metres.
// A game with its own level can replace these transforms and placeTarget.
export const railYaw = Math.atan2(-0.929, 1.424);
export const base = [-3.19, 0.401, 0.437];
export function arrange(tower, target, index, opponent) {
  tower.scene.position.set(...base);
  tower.scene.scale.setScalar(0.928);
  target.scene.scale.setScalar(0.813);
  placement(tower, (index === 3 ? 0.34 : 0.442) * Math.PI, towers[index]);
  placement(target, railYaw, targets[opponent]);
}

export function readSettings(search) {
  const params = new URLSearchParams(search);
  const get = (key, options) =>
    Math.max(
      0,
      options.findIndex((row) => row[0] === params.get(key)),
    );
  const num = (key, min, max, fallback) => {
    const raw = params.get(key);
    if (!raw || !/^(?:\d{1,3}(?:\.\d{1,6})?|\.\d{1,6})$/.test(raw)) return fallback;
    const val = Number(raw);
    return val >= min && val <= max ? val : fallback;
  };
  return {
    tower: get('tower', towers),
    target: get('target', targets),
    lead: params.get('aim') !== 'now',
    flight: Math.round(num('flight', 0.4, 1, 0.72) * 100) / 100,
    lang: params.get('lang') === 'ru' ? 'ru' : 'en',
    at: num('at', 0, 5, null),
  };
}
export function task(config) {
  const { tower, target, lead, flight, lang } = config;
  const names = 'models/' + towers[tower][0] + '.glb + models/' + targets[target][0] + '.glb';
  const params = 'lead = ' + lead + ', flight = ' + flight.toFixed(2);
  const acorn = tower === 1;
  if (lang === 'ru')
    return `Добавь в существующую сцену three.js выстрел Tavlei FX. Бери локальные файлы из Tavlei-FX-Lead-Shot.zip. Модели ${names}. Используй plan-shot.mjs и range.mjs. Параметры ${params} с. Повтори расстановку arrange(tower, target, ${tower}, ${target}). Передай placeTarget в planShot. В такте игры вызывай shot.advance(dt) с интервалом в секундах и обработай по одному разу каждое событие release и hit или miss. Позицию снаряда во время полёта получай из shot.arc.at(shot.time - shot.release). ${acorn ? 'Перенаправь существующий жёлудь acorn из модели, как в stage.js. ' : ''}Оставь проверку столкновений и урона в игровом коде. Проверь шаг, который пересекает оба события, и обратную перемотку через shot.seek. При удалении сцены вызови shot.dispose() и освободи ресурсы моделей.`;
  return `Integrate the Tavlei FX shot into the existing three.js scene using the local Tavlei-FX-Lead-Shot.zip. Load ${names}. Use plan-shot.mjs and range.mjs with ${params} seconds. Start with arrange(tower, target, ${tower}, ${target}). Pass placeTarget into planShot. Call shot.advance(dt) with seconds once per simulation tick and handle each returned release and hit or miss event once. While airborne, position the projectile at shot.arc.at(shot.time - shot.release). ${acorn ? 'Redirect the existing acorn mesh as in stage.js. ' : ''}Keep collision and damage decisions in gameplay. Test one frame spanning both events and a silent backward seek with shot.seek. Call shot.dispose() and release model resources on teardown.`;
}

export function snippet({ tower, target, lead, flight }) {
  return `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { arrange, placeTarget } from './range.mjs';
import { planShot } from './plan-shot.mjs';

export async function makeShot(scene) {
  const loader = new GLTFLoader();
  const [tower, target] = await Promise.all([
    loader.loadAsync('models/${towers[tower][0]}.glb'),
    loader.loadAsync('models/${targets[target][0]}.glb'),
  ]);
  scene.add(tower.scene, target.scene);
  arrange(tower, target, ${tower}, ${target});
  const shot = planShot(tower, target, { placeTarget, flight: ${flight.toFixed(2)}, lead: ${lead} });
  return { shot, tower, target };
}

// Pass the result of makeShot and delta time in seconds.
export function step({ shot }, dt, onCue) {
  for (const event of shot.advance(dt)) onCue(event);
  if (shot.airborne) return shot.arc.at(shot.time - shot.release);
  return null;
}`;
}

export function linkFor({ tower, target, lead, flight, lang }, time, guides = true) {
  const url = new URL('https://tavlei.github.io/tavlei-fx/guides/lead-shot/');
  url.searchParams.set('tower', towers[tower][0]);
  url.searchParams.set('target', targets[target][0]);
  url.searchParams.set('aim', lead ? 'ahead' : 'now');
  url.searchParams.set('flight', flight.toFixed(2));
  url.searchParams.set('at', time.toFixed(6));
  if (!guides) url.searchParams.set('path', 'off');
  if (lang === 'ru') url.searchParams.set('lang', 'ru');
  return url.href;
}
