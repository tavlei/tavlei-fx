const get = (id) => document.getElementById(id);
const language = get('language');
const blurbs = [...document.querySelectorAll('#text p')];
const status = get('status');
const copy = get('copy');
const reel = get('reel');
const error = get('video-error');
const jumps = [...document.querySelectorAll('[data-at]')];
const messages = {
  en: ['Copy description', 'Copied.', 'Text selected. Copy it with your keyboard.'],
  ru: ['Скопировать описание', 'Скопировано.', 'Текст выделен. Скопируйте его с клавиатуры.'],
  ja: ['紹介文をコピー', 'コピーしました。', '選択された文章を手動でコピーしてください。'],
  zh: ['复制简介', '已复制。', '已选中文本，请手动复制。'],
};
// English is the initial HTML. Keys with an underscore describe non-visible attributes.
const labels = {
  bar: ['Пресс-кит', 'プレスキット', '媒体资料'],
  _nav: ['О проекте', 'プロジェクト', '项目'],
  try: ['Открыть каталог', 'カタログを見る', '浏览特效库'],
  heading: [
    'Игровые 3D-эффекты\nдля ИИ-агентов',
    'AIエージェント向け\n3Dゲームエフェクト',
    '为编程智能体打造的\n3D 游戏特效',
  ],
  _picker: ['Язык страницы', 'ページの言語', '页面语言'],
  download: ['Скачать видео', '動画を保存', '下载视频'],
  more: ['Другие видео и кадры ↓', '動画・画像セット ↓', '更多视频和图片 ↓'],
  specs: [
    '15 секунд · 1080 × 1080 · Без звука · ',
    '15秒 · 1080 × 1080 · 音声なし · ',
    '15 秒 · 1080 × 1080 · 无声 · ',
  ],
  captions: ['Субтитры', '字幕', '字幕'],
  _reel: [
    'Три игровых события с кодом для three.js',
    'ゲーム内の3つの場面と three.js のコード',
    '三种游戏事件和相应的 three.js 代码',
  ],
  issue: ['Видео недоступно.', '動画を再生できません。', '无法播放视频。'],
  save: ['Скачать MP4', 'MP4 を保存', '下载 MP4'],
  clips: ['Сцены из ролика', '動画のシーン', '视频片段'],
  format: [
    'Запись в three.js WebGL · Кадры 1620 × 1068',
    'three.js WebGL で撮影 · 画像 1620 × 1068',
    '使用 three.js WebGL 录制 · 截图 1620 × 1068',
  ],
  ring: ['Кольцо льда', '着地時に氷の輪', '落地冰环'],
  ringInfo: [
    'При приземлении возьмите точку касания земли. После второго прыжка кольцо появится в новой точке.',
    '着地した瞬間の足元の座標を使います。次のジャンプでは、新しい着地点から氷の輪が広がります。',
    '角色落地时，读取双脚接触地面的位置。第二次跳跃后，冰环会从新的落地点向外扩散。',
  ],
  ringLink: ['Код кольца ↗', '氷の輪のコード ↗', '冰环代码 ↗'],
  _ringImage: [
    'Вокруг ног мага расходится голубое кольцо льда.',
    '魔法使いの足元から青白い氷の輪が広がる様子。',
    '淡蓝色的冰环从法师脚下扩散。',
  ],
  _ringTime: ['Включить эпизод с кольцом с начала ролика', '冒頭から着地シーンを再生', '从开头播放落地片段'],
  wings: ['Огненные крылья', '飛行中の炎の翼', '飞行时的火焰翅膀'],
  wingsInfo: [
    'Закрепите крылья на спине мага. Запустите эффект при взлёте и остановите после приземления.',
    '魔法使いの背中に翼を取り付けます。離陸時にループを1つだけ開始し、着地したら止めます。',
    '将翅膀绑定到法师背部。起飞时启动一次循环特效，落地时停止。',
  ],
  wingsLink: ['Код крыльев ↗', '炎の翼のコード ↗', '火焰翅膀代码 ↗'],
  _wingImage: [
    'Маг на огненных крыльях парит над ареной.',
    '炎の翼で闘技場の上を舞う魔法使い。',
    '法师展开火焰翅膀，在竞技场上空飞行。',
  ],
  _wingTime: ['Показать крылья с пятой секунды', '5秒から飛行シーンを再生', '从第 5 秒播放飞行片段'],
  missile: ['Самонаведение', '追尾ミサイル', '追踪导弹'],
  missileInfo: [
    'Передайте снаряду движущуюся цель. В момент попадания запустите второй эффект в точке удара.',
    '移動中のターゲットをミサイルに渡します。命中イベントから座標を取得し、その位置で別のエフェクトを再生します。',
    '将移动目标传给导弹。命中后，在命中事件返回的位置播放第二个特效。',
  ],
  missileLink: ['Код снаряда ↗', 'ミサイルのコード ↗', '导弹代码 ↗'],
  _missileTime: [
    'Показать снаряд с десятой секунды',
    '10秒からミサイルのシーンを再生',
    '从第 10 秒播放导弹片段',
  ],
  _missileImage: [
    'Снаряд поворачивает вслед за каменным великаном в прыжке.',
    '横に跳んだ石の巨人を追いかけるミサイル。',
    '导弹转向追踪跳往一侧的石巨人。',
  ],
  credits: ['Как указать проект', 'クレジット', '署名方式'],
  credit: [
    'Укажите название Tavlei FX и ссылку на',
    'Tavlei FX の名前とリンクを記載してください。',
    '请注明 Tavlei FX 并附上链接',
  ],
  license: ['Лицензия библиотеки', 'ライブラリのライセンス', '特效库许可证'],
  origin: [
    'В работе над кодом и частью текстур мы использовали ИИ.',
    'コードと一部のテクスチャの制作には AI を使用しています。',
    '我们借助 AI 编写了部分代码并制作了部分纹理。',
  ],
  textures: ['Происхождение текстур', 'テクスチャの出典', '纹理来源'],
  _extra: ['Ещё материалы', 'その他の資料', '更多资料'],
  logo: ['Скачать знак ↓', 'ロゴを保存 ↓', '下载标志 ↓'],
  recipe: ['Повторить съёмку ↗', '撮影手順 ↗', '重现拍摄过程 ↗'],
  game: ['Пресс-кит Rune Break ↗', 'Rune Break プレスキット ↗', 'Rune Break 媒体资料 ↗'],
};
const fields = [];
for (const [selector, attr] of [
  ['data-label', 'textContent'],
  ['data-name', 'aria-label'],
  ['data-alt', 'alt'],
]) {
  for (const node of document.querySelectorAll('[' + selector + ']')) {
    const key = node.getAttribute(selector);
    const values = labels[key];
    if (!values) throw Error('Unknown press label ' + key);
    const english =
      attr === 'textContent'
        ? key === 'heading'
          ? node.innerText
          : node.textContent
        : node.getAttribute(attr);
    fields.push({ node, key, attr, values: [english, ...values] });
  }
}
function translatePage(lang) {
  const index = ['en', 'ru', 'ja', 'zh'].indexOf(lang);
  document.documentElement.lang = lang;
  for (const { node, key, attr, values } of fields) {
    if (attr !== 'textContent') node.setAttribute(attr, values[index]);
    else if (key === 'heading') {
      const [a, b] = values[index].split('\n');
      node.replaceChildren(a, document.createElement('br'), b);
    } else node.textContent = values[index];
  }
  document.title = 'Tavlei FX · ' + document.querySelector('header span').textContent;
  const suffix = lang === 'en' ? '' : '.' + lang;
  document.querySelector('.specs a').setAttribute('href', 'Gameplay' + suffix + '.vtt');
  const tracks = Array.from(document.querySelectorAll('track'));
  const next = tracks.find((t) => t.srclang === lang);
  const on = tracks.some((t) => t.track.mode === 'showing');
  if (on) for (const t of tracks) t.track.mode = t === next ? 'showing' : 'disabled';
}
function choose(code) {
  const current = blurbs.find((p) => p.lang === code) ?? blurbs[0];
  for (const p of blurbs) p.hidden = p !== current;
  language.value = current.lang;
  translatePage(current.lang);
  copy.textContent = messages[current.lang][0];
  copy.lang = status.lang = current.lang;
  status.textContent = '';
}
document.querySelector('.tools').hidden = false;
choose(location.hash.slice(1) || navigator.language.split('-')[0]);
window.addEventListener('hashchange', () => {
  if (blurbs.some((b) => b.lang === location.hash.slice(1))) choose(location.hash.slice(1));
});
language.onchange = () => {
  choose(language.value);
  try {
    history.replaceState(null, '', '#' + language.value);
  } catch {}
};
copy.onclick = async () => {
  const p = blurbs.find((b) => !b.hidden);
  const [, ok, manual] = messages[p.lang];
  try {
    await navigator.clipboard.writeText(p.textContent);
    if (!p.hidden) status.textContent = ok;
  } catch {
    if (p.hidden) return;
    const range = document.createRange();
    range.selectNodeContents(p);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = manual;
  }
};

function failed() {
  error.hidden = false;
  for (const b of jumps) b.hidden = true;
}
function reflect() {
  const index = Math.min(jumps.length - 1, Math.floor(reel.currentTime / 5));
  for (const [i, b] of jumps.entries()) b.setAttribute('aria-current', String(!reel.ended && i === index));
}
if (!reel.canPlayType('video/mp4')) failed();
else {
  reel.addEventListener('error', failed);
  reel.querySelector('source').addEventListener('error', failed);
  for (const event of ['timeupdate', 'play', 'seeked', 'ended']) reel.addEventListener(event, reflect);
  let latest = 0;
  for (const b of jumps) {
    b.hidden = false;
    b.onclick = async () => {
      const target = Number(b.dataset.at);
      const request = ++latest;
      reel.scrollIntoView({ block: 'center' });
      try {
        // In WebKit the first seek may land at zero while metadata is still
        // pending. Request playback on the original gesture, then seek again.
        if (reel.readyState === 0) {
          reel.addEventListener(
            'loadedmetadata',
            () => {
              if (request === latest) reel.currentTime = target;
            },
            { once: true },
          );
        } else reel.currentTime = target;
        await reel.play();
        if (request === latest) error.hidden = true;
      } catch {
        if (request === latest) error.hidden = false;
      }
    };
  }
}
