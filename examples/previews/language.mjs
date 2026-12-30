// Collection IDs, filenames and URLs always retain their original spellings.
const labels = {
  projectile: 'Снаряд',
  aura: 'Аура',
  shield: 'Щит',
  aoe: 'По площади',
  nova: 'Ударная волна',
  portal: 'Портал',
  sky_strike: 'Удар с неба',
  cast: 'Заклинание',
  level_up: 'Новый уровень',
  telegraph: 'Предупреждение',
  world_ui: 'Указатель',
  impact: 'Попадание',
  heal: 'Лечение',
  spawn: 'Появление',
  environment_loop: 'Окружение',
  zone: 'Область',
  celebration: 'Праздник',
  beam: 'Луч',
  ground_slam: 'Удар о землю',
  vortex: 'Воронка',
  movement: 'Движение',
  line_wave: 'Волна',
  muzzle: 'Вспышка выстрела',
  magic_circle: 'Магический круг',
  impact_surface: 'Удар о поверхность',
  teleport: 'Телепорт',
  pickup: 'Подбор',
  summon: 'Призыв',
  death: 'Гибель',
  cone: 'Конус',
  chain: 'Цепь',
  splash: 'Всплеск',
  slash: 'Взмах',
  explosion: 'Взрыв',
  dash: 'Рывок',
  weather: 'Погода',
  smoke_cloud: 'Дым',
  loot_beam: 'Луч добычи',
  weapon_trail: 'След оружия',
  status: 'Статус',
  screen: 'На экране',
  crystal: 'Кристалл',
  arcane: 'Магия',
  holy: 'Свет',
  poison: 'Яд',
  nature: 'Природа',
  water: 'Вода',
  wind: 'Ветер',
  ice: 'Лёд',
  lightning: 'Молния',
  tech: 'Техника',
  fire: 'Огонь',
  lava: 'Лава',
  dark: 'Тьма',
  void: 'Пустота',
  earth: 'Земля',
  neutral: 'Нейтральный',
  physical: 'Физический',
  sound: 'Звук',
  blood: 'Кровь',
  acid: 'Кислота',
  toon: 'Мультяшный',
  realistic: 'Реализм',
  Celestial: 'Светила',
  Woodland: 'Лес',
  Winter: 'Зима',
  Machines: 'Механизмы',
  Tide: 'Прилив',
  Caldera: 'Кальдера',
  Nightfall: 'Сумерки',
  Realistic: 'Реализм',
  Voltage: 'Напряжение',
  Surfaces: 'Поверхности',
  Shockwaves: 'Ударные волны',
  Skyfall: 'С небес',
  Channel: 'Потоки магии',
  Rewards: 'Награды',
  Momentum: 'Инерция',
  Summoning: 'Призыв',
  Remedies: 'Исцеление',
  Conditions: 'Состояния',
  Wayfinding: 'Навигация',
  Currents: 'Течения',
  Habitats: 'Среда обитания',
  Lenses: 'Линзы',
  Hamlets: 'Деревни',
  Fireworks: 'Фейерверки',
  Midway: 'Аттракционы',
  Companions: 'Спутники',
  Dungeon: 'Подземелье',
  Seals: 'Печати',
  Gateways: 'Врата',
  Projectiles: 'Снаряды',
  Docklands: 'Доки',
  Keepsakes: 'Талисманы',
  Fencing: 'Фехтование',
  Upheaval: 'Разломы',
  Eddies: 'Водовороты',
  Signposts: 'Указатели',
  Guilds: 'Гильдии',
  Crossfire: 'Перекрёстный огонь',
  Season: 'Времена года',
  Procession: 'Шествие',
  Guardians: 'Стражи',
  Relays: 'Ретрансляторы',
  Wonders: 'Чудеса света',
  Resonance: 'Резонанс',
  Regalia: 'Регалии',
  Passages: 'Проходы',
  Outpost: 'Форпост',
  Breath: 'Дыхание',
  Honors: 'Почести',
  Traces: 'Следы',
  Crossings: 'Переправы',
  Contacts: 'Касания',
  Invocations: 'Заклинания',
  Familiars: 'Фамильяры',
  Treasury: 'Сокровищница',
  Bastions: 'Бастионы',
  Filaments: 'Нити',
  Highlands: 'Высокогорье',
  Waterworks: 'Водные механизмы',
  Seekers: 'Самонаведение',
  Landmarks: 'Здания',
  Wildflight: 'Стаи',
  Footfalls: 'Следы шагов',
  Woodcut: 'Рубка леса',
  Reveals: 'Открытие призов',
  Caravan: 'Походные лавки',
  Switches: 'Переключатели',
  Seafront: 'Набережная',
  Sentries: 'Башни',
  Patrol: 'Патруль',
  Festival: 'Ярмарка',
  Upgrades: 'Улучшения',
  Transit: 'Транспорт',
  Traps: 'Ловушки',
};
export const term = (key, ru) => (ru && Object.hasOwn(labels, key) ? labels[key] : key);

export function bindLanguage(local) {
  const parts = [];
  for (const attr of ['', 'aria-label', 'title', 'alt', 'placeholder']) {
    const key = attr ? 'data-ru-' + attr : 'data-ru';
    for (const node of document.querySelectorAll('[' + key + ']')) {
      const en = attr ? node.getAttribute(attr) : node.textContent;
      const ru = node.getAttribute(key);
      parts.push((russian) => {
        if (attr) node.setAttribute(attr, russian ? ru : en);
        else node.textContent = russian ? ru : en;
      });
    }
  }
  return (ru) => {
    document.documentElement.lang = ru ? 'ru' : 'en';
    for (const translate of parts) translate(ru);
    const place = document.querySelector('.location');
    place.textContent = local
      ? ru
        ? 'Локальная коллекция'
        : 'Offline collection'
      : ru
        ? 'Превью эффектов'
        : 'Effect previews';
    for (const link of document.querySelectorAll('.archives [data-set]')) {
      const name = link.dataset.set;
      const count = link.textContent.match(/\(\d+\)/)?.[0] || '';
      link.textContent = term(name, ru) + ' ' + count + ' ↓';
    }
    const base = 'https://tavlei.github.io/tavlei-fx/';
    document.querySelector('nav a[href*="/catalog/"]').href = base + 'catalog/' + (ru ? 'ru/' : '');
    document.querySelector('nav a[href*="/models/"]').href = base + 'models/' + (ru ? '?lang=ru' : '');
  };
}
