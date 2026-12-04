import type { Lang } from './config';

/**
 * UI strings. Short fixed labels only, no prose about effects. The ru/zh/ja wording is GUESS-level (not checked by a
 * native speaker), which is why those pages are noindex by default (plan 4.4).
 */
export interface Strings {
  siteName: string;
  titleSuffix: string;
  effectsWord: string;
  effectWord: string;
  forEngines: string;
  licenseMit: string;
  elementsLabel: string;
  stylesLabel: string;
  intensityLabel: string;
  videoPlaceholder: string;
  codeHeading: string;
  codePlaceholder: string;
  detailsHeading: string;
  attachLabel: string;
  lifecycleLabel: string;
  phasesLabel: string;
  layersLabel: string;
  alsoSearchedHeading: string;
  similarHeading: string;
  licenseHeading: string;
  licenseText: string;
  provenancePlaceholder: string;
  home: string;
  catalog: string;
  roleHub: string;
  elementHub: string;
  rolesHeading: string;
  elementsHeading: string;
  agentsLine: string;
  countLine: (n: number) => string;
  hubIntro: (what: string, n: number) => string;
}

export const T: Record<Lang, Strings> = {
  en: {
    siteName: 'tavlei-fx', titleSuffix: 'free 3D VFX for Unity & three.js', effectsWord: 'effects', effectWord: 'effect',
    forEngines: 'for Unity and three.js', licenseMit: 'MIT licensed',
    elementsLabel: 'Elements', stylesLabel: 'Styles', intensityLabel: 'Intensity',
    videoPlaceholder: 'Video preview: placeholder (render pending)',
    codeHeading: 'Code', codePlaceholder: 'Code snippets: placeholder (generated later from the catalog)',
    detailsHeading: 'Parameters and details', attachLabel: 'Attach', lifecycleLabel: 'Lifecycle', phasesLabel: 'Phases', layersLabel: 'Layers',
    alsoSearchedHeading: 'Also searched as', similarHeading: 'Similar effects',
    licenseHeading: 'License', licenseText: 'MIT.', provenancePlaceholder: 'Texture provenance: placeholder (filled when renders land).',
    home: 'Home', catalog: 'All effects', roleHub: 'Role', elementHub: 'Element',
    rolesHeading: 'Effects by role', elementsHeading: 'Effects by element',
    agentsLine: 'For agents: /llms.txt and a .md twin of every page.',
    countLine: (n) => `${n} effects in the catalog.`,
    hubIntro: (what, n) => `${what}: ${n} effects, for Unity and three.js.`,
  },
  ru: {
    siteName: 'tavlei-fx', titleSuffix: 'бесплатные 3D VFX для Unity и three.js', effectsWord: 'эффекты', effectWord: 'эффект',
    forEngines: 'для Unity и three.js', licenseMit: 'лицензия MIT',
    elementsLabel: 'Стихии', stylesLabel: 'Стили', intensityLabel: 'Сила',
    videoPlaceholder: 'Видео-превью: заглушка (рендер позже)',
    codeHeading: 'Код', codePlaceholder: 'Сниппеты кода: заглушка (будут сгенерированы из каталога)',
    detailsHeading: 'Параметры и детали', attachLabel: 'Крепление', lifecycleLabel: 'Жизненный цикл', phasesLabel: 'Фазы', layersLabel: 'Слои',
    alsoSearchedHeading: 'Также ищут как', similarHeading: 'Похожие эффекты',
    licenseHeading: 'Лицензия', licenseText: 'MIT.', provenancePlaceholder: 'Происхождение текстур: заглушка (заполнится после рендеров).',
    home: 'Главная', catalog: 'Все эффекты', roleHub: 'Роль', elementHub: 'Стихия',
    rolesHeading: 'Эффекты по ролям', elementsHeading: 'Эффекты по стихиям',
    agentsLine: 'Для агентов: /llms.txt и .md-двойник каждой страницы.',
    countLine: (n) => `Эффектов в каталоге: ${n}.`,
    hubIntro: (what, n) => `${what}: эффектов ${n}, для Unity и three.js.`,
  },
  zh: {
    siteName: 'tavlei-fx', titleSuffix: '免费 Unity 与 three.js 3D 特效', effectsWord: '特效', effectWord: '特效',
    forEngines: '适用于 Unity 和 three.js', licenseMit: 'MIT 许可',
    elementsLabel: '元素', stylesLabel: '风格', intensityLabel: '强度',
    videoPlaceholder: '视频预览：占位（稍后渲染）',
    codeHeading: '代码', codePlaceholder: '代码片段：占位（之后由目录生成）',
    detailsHeading: '参数与细节', attachLabel: '挂载', lifecycleLabel: '生命周期', phasesLabel: '阶段', layersLabel: '图层',
    alsoSearchedHeading: '也可搜索为', similarHeading: '相似特效',
    licenseHeading: '许可', licenseText: 'MIT。', provenancePlaceholder: '贴图来源：占位（渲染完成后填写）。',
    home: '首页', catalog: '全部特效', roleHub: '角色', elementHub: '元素',
    rolesHeading: '按角色浏览', elementsHeading: '按元素浏览',
    agentsLine: '面向智能体：/llms.txt 以及每个页面的 .md 版本。',
    countLine: (n) => `目录中共有 ${n} 个特效。`,
    hubIntro: (what, n) => `${what}：${n} 个特效，适用于 Unity 和 three.js。`,
  },
  ja: {
    siteName: 'tavlei-fx', titleSuffix: 'Unity / three.js 向け無料 3D VFX', effectsWord: 'エフェクト', effectWord: 'エフェクト',
    forEngines: 'Unity と three.js 向け', licenseMit: 'MIT ライセンス',
    elementsLabel: '属性', stylesLabel: 'スタイル', intensityLabel: '強度',
    videoPlaceholder: 'ビデオプレビュー：プレースホルダー（レンダリング待ち）',
    codeHeading: 'コード', codePlaceholder: 'コードスニペット：プレースホルダー（カタログから後で生成）',
    detailsHeading: 'パラメータと詳細', attachLabel: 'アタッチ', lifecycleLabel: 'ライフサイクル', phasesLabel: 'フェーズ', layersLabel: 'レイヤー',
    alsoSearchedHeading: '別の呼び方', similarHeading: '似たエフェクト',
    licenseHeading: 'ライセンス', licenseText: 'MIT。', provenancePlaceholder: 'テクスチャの出典：プレースホルダー（レンダリング後に記入）。',
    home: 'ホーム', catalog: 'すべてのエフェクト', roleHub: 'ロール', elementHub: '属性',
    rolesHeading: 'ロール別', elementsHeading: '属性別',
    agentsLine: 'エージェント向け：/llms.txt と各ページの .md 版。',
    countLine: (n) => `カタログ内のエフェクト数：${n}。`,
    hubIntro: (what, n) => `${what}：${n} 件、Unity と three.js 向け。`,
  },
};
