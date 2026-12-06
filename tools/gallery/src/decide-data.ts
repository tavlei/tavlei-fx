// The owner's open look decisions (`/decide`). Each decision: rows of effects, one column per option, the current main
// first («сейчас»). A shot is an effect file in this repo, optionally changed on the fly (hex swap, emitters dropped), so
// a draft option can be previewed without merging its branch. An option with `pending` has nothing to show yet.

/** Changes applied to the effect JSON before rendering. `hex`: every occurrence of a key colour (any case) becomes the value. */
export type Transform = { hex?: Record<string, string>; dropEmitters?: string[] };
/** `fx` and `assetRoot` are relative to the repo (`assetRoot` default: the repo root, where `textures/` lives). */
export type Shot = { fx: string; element?: string; assetRoot?: string; transform?: Transform };
export type OptionDef = { id: string; label: string; note?: string; pending?: string; shots?: Shot[] };
export type DecisionDef = { id: string; title: string; differs: string; rows: string[]; options: OptionDef[] };

const NOW = 'сейчас';

// Neutral ramp (draft PR #174): five stops dark to hot, from taxonomy/element.yaml on main and on the option branches.
const NEUTRAL = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
const ramp = (stops: string[]): Transform => ({ hex: Object.fromEntries(NEUTRAL.map((c, i) => [c, stops[i]!])) });
const NEUTRAL_FX = ['effects/pickup/coin/toon.fx.json', 'effects/impact/critical/toon.fx.json', 'effects/spawn/poof/toon.fx.json'];
const neutralShots = (t?: Transform): Shot[] => NEUTRAL_FX.map((fx) => ({ fx, element: 'neutral', ...(t ? { transform: t } : {}) }));

// Light-background drafts (PR #152), built from branch lightbg-drafts into tools/gallery/decide/lightbg.
const LB = 'tools/gallery/decide/lightbg';
const lightbgShots = (opt: string): Shot[] => [
  { fx: `${LB}/${opt}/orb.fx.json`, element: 'fire', assetRoot: LB },
  { fx: `${LB}/${opt}/coin.fx.json`, element: 'neutral', assetRoot: LB },
];

export const DECISIONS: DecisionDef[] = [
  {
    id: 'fog-haze',
    title: 'Туман',
    differs: 'Сплошная стена из 4 тонов против прозрачной дымки, сквозь которую видно сцену.',
    rows: ['weather/fog'],
    options: [
      { id: 'wall', label: `стена (${NOW})`, shots: [{ fx: 'effects/weather/fog/toon.fx.json' }] },
      // Another agent is making the haze as a new variant; put its effect file here once it is in main.
      { id: 'haze', label: 'дымка', pending: 'в работе: дымку делает другой агент' },
    ],
  },
  {
    id: 'neutral-ramp',
    title: 'Нейтральная палитра',
    differs: 'Цвета элемента neutral: ровные серые, тёпло-холодная, «тушь» или «сталь» (черновик PR #174).',
    rows: ['pickup/coin', 'impact/critical', 'spawn/poof'],
    options: [
      { id: 'now', label: `серые (${NOW})`, shots: neutralShots() },
      { id: 'a', label: 'A тёплый/холодный', shots: neutralShots(ramp(['#1c1a2e', '#4b4a6e', '#9a94b8', '#ead8bc', '#fff6e6'])) },
      { id: 'b', label: 'B тушь', shots: neutralShots(ramp(['#0b0b0f', '#34343c', '#74747e', '#c8c8d0', '#ffffff'])) },
      { id: 'c', label: 'C сталь', note: 'совет автора черновика', shots: neutralShots(ramp(['#0e1019', '#283656', '#5b7cb4', '#c4d6ee', '#fffaf0'])) },
    ],
  },
  {
    id: 'light-bg',
    title: 'Читаемость на светлом фоне',
    differs: 'Как toon-эффекту читаться на светлом: подложка, тёмный контур или плоские плашки (черновик PR #152).',
    rows: ['projectile/orb', 'pickup/coin'],
    options: [
      {
        id: 'now',
        label: NOW,
        shots: [
          { fx: 'effects/projectile/orb/toon.fx.json', element: 'fire' },
          { fx: 'effects/pickup/coin/toon.fx.json', element: 'neutral' },
        ],
      },
      { id: 'a', label: 'A подложка', note: 'черновик сделан на монете с утра 06.12, до её правок в main', shots: lightbgShots('a-body') },
      { id: 'b', label: 'B контур', note: 'совет автора черновика', shots: lightbgShots('b-ink') },
      { id: 'c', label: 'C плоские плашки', shots: lightbgShots('c-alpha') },
    ],
  },
  {
    id: 'heal-colour',
    title: 'Цвет лечения (heal/burst, realistic)',
    differs: 'Ядовито-зелёные искры против золотых.',
    rows: ['heal/burst'],
    options: [
      { id: 'green', label: `зелёный (${NOW})`, shots: [{ fx: 'effects/heal/burst/realistic.fx.json' }] },
      { id: 'gold', label: 'золото', note: 'превью: тот же эффект в элементе holy', shots: [{ fx: 'effects/heal/burst/realistic.fx.json', element: 'holy' }] },
    ],
  },
  {
    id: 'black-hole-star',
    title: 'Звезда в конце чёрной дыры (vortex/black_hole, realistic)',
    differs: 'Дыра закрывается со вспышкой-звездой или просто гаснет.',
    rows: ['vortex/black_hole'],
    options: [
      { id: 'star', label: `со звездой (${NOW})`, shots: [{ fx: 'effects/vortex/black_hole/realistic.fx.json' }] },
      { id: 'no-star', label: 'без звезды', note: 'превью: убран слой close_flash', shots: [{ fx: 'effects/vortex/black_hole/realistic.fx.json', transform: { dropEmitters: ['close_flash'] } }] },
    ],
  },
];
