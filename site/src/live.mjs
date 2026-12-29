// Build real effect pages from the same authored availability as the CLI.
// The default documentation build remains independent of local GPU captures.
import { stillName } from '../../scripts/still-name.mjs';
import { HREFLANG, LANGS, DEFAULT_CONFIG } from './config.ts';
import { LANG_NAMES, alternates, buildPages, effectPath, elementPath, rolePath } from './pages.ts';
import { esc, jsonLd, renderSitemap } from './render.ts';
import { validate } from './validate.ts';
import { gameEvents } from '../../scripts/game-events.mjs';
import { publicText, pretty } from '../public/labels.mjs';
import { exampleText, agentTask } from '../../scripts/effect-call.mjs';

export const project = 'https://github.com/tavlei/tavlei-fx';
export const arena = 'https://tavlei.github.io/tavlei-fx';
export const base = arena + '/catalog/';
const prefix = new URL(base).pathname;
const url = (relative) => prefix + relative;
const home = (lang) => url(lang + '/');
const browse = (lang) => url(lang + '/effects/');
const link = (path, text) => `<a href="${esc(path)}">${esc(text)}</a>`;
const option = (value, text, current) =>
  `<option value="${esc(value)}"${current === value ? ' selected' : ''}>${esc(text)}</option>`;
const label = (name, field) => `<label><span>${esc(name)}</span>${field}</label>`;
const json = (data) => JSON.stringify(data).replaceAll('<', '\\u003c');
const mark = `<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z"/></svg>`;
const featured = [
  'vortex/black_hole',
  'aura/wings',
  'aoe/blizzard',
  'explosion/large',
  'portal/ground',
  'vortex/tornado',
  'celebration/coin_shower',
  'shield/dome',
  'projectile/orb',
  'vortex/whirlpool',
  'aura/runes',
  'environment_loop/campfire',
  'sky_strike/meteor',
];
const choice = {
  'vortex/black_hole': 'realistic',
  'aura/wings': 'realistic',
  'portal/ground': 'realistic',
  'explosion/large': 'stylized_realistic',
  'vortex/whirlpool': 'realistic',
  'environment_loop/campfire': 'stylized_realistic',
};
const rank = (id) => {
  const i = featured.indexOf(id);
  return i < 0 ? Infinity : i;
};
const poster = (row, element = row.element) => url('thumbs/' + stillName(row.slug, row.element, element) + '.png');
const perLang = (alts, lang) => alts.find((a) => a.hreflang === HREFLANG[lang]).url;

function navigation(ctx) {
  const { t, l, alts } = ctx;
  const languages = LANGS.map((k) =>
    option(new URL(perLang(alts, k)).pathname, LANG_NAMES[k], new URL(perLang(alts, l)).pathname),
  ).join('');
  return `<header><nav class="wrap nav">
 <a class="brand" href="${arena}/">${mark}Tavlei FX</a>
 <a href="${browse(l)}" class="nav-catalog">${t.collection}</a>
 <a href="${arena}/#examples" class="nav-across">${t.arena}</a>
 <a href="${arena}/preview/" class="nav-across">${t.review}</a>
 <div class="spacer"></div>
 <select id="language" aria-label="${t.language}">${languages}</select>
 <a class="github" aria-label="${t.github}" href="${project}"><span aria-hidden="true">☆</span> <span class="star">${t.github}</span><span class="mini">GitHub</span></a>
 </nav></header>`;
}
function footer(ctx) {
  const { t, l, alts } = ctx;
  const languages = LANGS.map((k) => link(new URL(perLang(alts, k)).pathname, LANG_NAMES[k])).join('');
  return `<footer class="wrap"><div><strong>Tavlei FX</strong><span>${t.license}</span></div>
 <nav>${link(browse(l), t.full)}${link(arena + '/#examples', t.arena)}${link(arena + '/preview/', t.review)}
 ${link(url('llms.txt'), t.agent)}${link(project, 'GitHub')}</nav><nav>${languages}</nav></footer>`;
}
function card(group, ctx, priority = false) {
  const { effect: e, rows } = group;
  const { l, roles } = ctx;
  const fixedElement = ctx.page.kind === 'element' ? ctx.page.groupKey.split(':')[1] : undefined;
  const preview = rows.find((r) => r.elements.includes(fixedElement)) ?? rows[0];
  const element = fixedElement ?? preview.element;
  const href = url(effectPath(l, e));
  const urlTo = fixedElement
    ? href + '?style=' + preview.style + '&amp;element=' + fixedElement
    : href;
  const [zoom, x, y] = preview.crops?.[element] ?? preview.crop;
  const words = [
    e.id,
    pretty(e.variant),
    roles[e.role].name,
    ...e.synonyms[l],
    ...e.elements,
    ...rows.map((r) => r.style),
  ].join(' ');
  return `<a class="card" href="${urlTo}" data-key="${esc(words)}" data-role="${e.role}" data-palettes="${esc(json(rows.map((r) => [r.style, r.elements, r.crop, r.element, r.crops, gameEvents(r).map((e) => e.key)])))}">
  <div class="picture"><img alt="" style="transform:scale(${zoom}) translate(${x}%,${y}%)" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" src="${poster(preview, element)}" width="320" height="320"><span aria-hidden="true">↗</span></div>
  <div class="caption"><strong>${esc(pretty(e.variant))}</strong><span>${esc(roles[e.role].name)}</span></div>
 </a>`;
}
function headerFor(ctx) {
  const { t, l, page, groups, roles, els } = ctx;
  const homePage = page.kind === 'root' || page.kind === 'home';
  if (homePage)
    return `<section class="hero">
  <div><p class="kicker">Tavlei FX <i>·</i> Unity 6 URP <i>·</i> three.js</p>
   <h1>${t.title}</h1><p class="lede">${t.claim}</p>
   <div class="cta"><a class="primary" href="${browse(l)}">${t.browse} <span>↗</span></a>${link(project + '#ask-a-coding-agent', t.guide)}</div>
  </div>
  <a class="hero-art" href="${arena}/#examples" aria-label="${t.arena}"><img alt="" width="1450" height="410" src="${url('arena.webp')}" fetchpriority="high"><span>▷ &nbsp; ${t.arena}</span></a>
 </section>`;
  const id = page.groupKey.split(':')[1];
  const name = page.kind === 'role' ? roles[id].name : page.kind === 'element' ? els[id].name : t.full;
  const chunk = page.kind === 'role' ? roles[id] : page.kind === 'element' ? els[id] : undefined;
  return `<div class="mast"><div class="crumb">${link(home(l), t.collection)} ${chunk ? ' / ' + link(browse(l), t.full) : ''}</div>
 <h1>${esc(name)}</h1>${chunk?.description && l === 'en' ? ' <p class="lede">' + esc(chunk.description) + '</p>' : ''}
 </div>`;
}
function directory(ctx) {
  const { l, t, all, groups, roleNames, elementNames } = ctx;
  const any = [...new Set(all.flatMap((g) => g.rows.map((r) => r.style)))].sort();
  const filters = `<section class="filters" data-scope="${ctx.page.kind}" data-value="${ctx.page.groupKey.split(':')[1] || ''}" aria-label="${t.search}">
 <input type="search" id="search" placeholder="${t.search}" aria-label="${t.search}" autocomplete="off">
 <select id="role" aria-label="${t.choose}">${option('', t.choose)}${roleNames.map(([id, n]) => option(id, n)).join('')}</select>
 <select id="element" aria-label="${t.allElements}">${option('', t.allElements)}${elementNames.map(([id, n]) => option(id, n)).join('')}</select>
 <select id="style" aria-label="${t.allStyles}">${option('', t.allStyles)}${any.map((id) => option(id, pretty(id))).join('')}</select>
 </section>`;
  const listing = groups.map((g, i) => card(g, ctx, i < 4)).join('');
  return (
    headerFor(ctx) +
    filters +
    `<div class="summary"><output id="matches" aria-live="polite">${groups.length} ${t.total}</output>
 <button type="button" id="reset" class="text" hidden>${t.clear}</button></div>
 <div class="cards" id="library">${listing}</div><p id="empty" hidden>${t.none}</p>
 <details class="topics"><summary>${t.tags}</summary><nav>${roleNames.map(([k, n]) => link(url(rolePath(l, k)), n)).join('')}</nav><nav>${elementNames.map(([k, n]) => link(url(elementPath(l, k)), n)).join('')}</nav></details>`
  );
}

function effectView(ctx) {
  const { l, t, page, related } = ctx,
    e = page.effect,
    rows = ctx.groups[0].rows,
    row = rows[0];
  const title = pretty(e.variant),
    role = ctx.roles[e.role].name;
  const roleLink = link(url(rolePath(l, e.role)), role);
  const siblings = ctx.all.filter((g) => g.effect.role === e.role);
  const index = siblings.findIndex((g) => g.effect.id === e.id);
  const neighbor = (step) =>
    url(effectPath(l, siblings[(index + step + siblings.length) % siblings.length].effect));
  const opts = rows.map((s) => option(s.style, pretty(s.style))).join('');
  const palettes = row.elements.map((x) => option(x, pretty(x), row.element)).join('');
  const text = exampleText(row, row.element, 'three');
  const entry = { rows, t };
  return `<div class="crumb trail">${link(browse(l), t.back)} / ${roleLink}<span class="spacer"></span>
 ${siblings.length > 1 ? `<a class="round" aria-label="${t.prev}" href="${neighbor(-1)}">←</a><a class="round" aria-label="${t.next}" href="${neighbor(1)}">→</a>` : ''}</div>
 <article class="study">
 <div class="work">
  <div id="stage"><img id="poster" alt="${esc(title)}" src="${poster(row)}" fetchpriority="high" width="320" height="320"><canvas aria-label="${t.orbit}" id="scene" hidden></canvas>
   <div class="top" id="camera" hidden><select id="setting" aria-label="${t.scene}" title="${t.scene}"><option value="">${t.settings[0]}</option><option value="harbor">${t.settings[1]}</option><option value="mage">${t.settings[2]}</option><option value="duel">${t.settings[3]}</option></select>
    <button id="home-view" type="button" aria-label="${t.view}" title="${t.view}">⌖</button>
    <button id="day" type="button" aria-pressed="false">${t.light}</button></div>
   <span id="status" role="status" hidden></span>
  </div>
  <div id="playback" hidden><button id="play" type="button">${t.play}</button><button id="restart" type="button" title="${t.replay}" aria-label="${t.replay}">↻</button>
   <input type="range" id="clock" aria-label="${t.timeline}" min="0" max="${row.duration}" step=".001" value="0">
   <output id="time" for="clock">0.00 s</output><select id="rate" aria-label="${t.speed}"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option></select>
   <button id="hit" type="button" hidden>${t.hit}</button>
  </div>
  <span id="hint">${t.orbit}</span>
 </div>
 <div class="copy">
 <p class="kicker">${esc(role)} <i>·</i> MIT</p><h1>${esc(title)}</h1>
 <div class="byline"><code>${e.id}</code><span id="duration">${row.duration} s</span></div>
 ${l === 'en' && row.brief ? '<p class="description">' + esc(row.brief) + '</p>' : ''}
 <div class="switches">
 ${label(t.style, `<select id="style"${rows.length === 1 ? ' disabled' : ''}>${opts}</select>`)}
 ${label(t.element, `<select id="element"${row.elements.length === 1 ? ' disabled' : ''}>${palettes}</select>`)}
 <label id="event-field" hidden><span>${t.eventLabel}</span><select id="trigger"></select></label>
 </div>
 <div class="snippet">
 <div><select id="engine" aria-label="${t.engine}"><option value="three">three.js</option><option value="unity">Unity 6 URP</option></select>
 <button id="copy" class="text" type="button">${t.copy}</button></div>
 <pre><code id="snippet">${esc(text)}</code></pre></div>
 <p class="small" id="setup">${t.setup}</p>
 <div class="agentRow">
 <button id="copy-task" class="primary" type="button">${t.agentCopy}</button>
 <details><summary>${t.agentRead}</summary><pre id="task">${esc(agentTask(row, row.element, 'three'))}</pre></details>
 </div>
 <textarea id="manual" readonly hidden aria-label="${t.copy}"></textarea>
 <div class="cta"><button type="button" class="text" id="zip">${t.download}</button>
 <button type="button" class="text" id="share">${t.copyLink}</button>
 <button type="button" class="text" id="embed">${t.embed}</button></div>
 <p class="small" id="help" role="status">${t.starter}</p>
 <nav class="out"><a href="${project}#threejs" id="setup-guide">${t.guide}</a><a id="source" href="${row.source}">${t.source}</a>${link(url(page.path + 'index.md'), 'Markdown')}</nav>
 <details class="spec"><summary>${t.details}</summary>
 <dl><dt>${t.emitters}</dt><dd id="count">${row.count}</dd>
 <dt>${t.phase}</dt><dd id="phases">${row.phases.join(' → ')}</dd></dl><a id="fxir" href="${row.definition}">${t.filename}</a>
 <p id="origins"></p></details>
 </div></article>
 ${related.length ? `<section class="more"><h2>${t.related}</h2><div class="cards">${related.map((g) => card(g, ctx)).join('')}</div></section>` : ''}
 <script id="study" type="application/json">${json(entry)}</script>`;
}

function document(ctx) {
  const { page, l, t, alts, config, groups } = ctx;
  const canonical = base + page.path;
  const response = page.effect ? 'en/effects/' + groups[0].effect.id + '/index.json' : 'index.json';
  const share = page.effect ? base + 'thumbs/' + groups[0].rows[0].slug + '.png' : base + 'arena.webp';
  const jsonGraph = jsonLd(page, config);
  for (const node of jsonGraph['@graph']) {
    if (node['@type'] === 'SoftwareSourceCode') {
      node.codeRepository = project;
      node.programmingLanguage = 'TypeScript';
      node.image = share;
      node.runtimePlatform = 'three.js';
    }
  }
  return `<!doctype html>
<html lang="${HREFLANG[l]}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<base href="${prefix}"><title>${esc(page.title)}</title><meta name="theme-color" content="#111116">
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="${url('icon.svg')}" type="image/svg+xml">
<link rel="canonical" href="${canonical}"><link rel="alternate" type="text/markdown" href="${canonical}index.md">
<link rel="alternate" type="application/json" href="${base + response}">
${page.effect ? '<link rel="related" type="application/json" title="Gameplay events" href="' + base + 'en/effects/' + groups[0].effect.id + '/events.json">' : ''}
${alts.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.url}">`).join('\n')}
<meta property="og:title" content="${esc(page.title)}"><meta property="og:type" content="website">
<meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${share}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(jsonGraph)}</script>
<link rel="stylesheet" href="${url('catalog.css')}">
<script defer type="module" src="${url(page.effect ? 'assets/detail.js' : 'assets/directory.js')}"></script>
</head><body data-lang="${l}" data-count="${t.total}">
${navigation(ctx)}
<main class="wrap">${page.effect ? effectView(ctx) : directory(ctx)}</main>
${footer(ctx)}
</body></html>\n`;
}

function markdown(ctx) {
  const { page, l, t, groups, related, roles } = ctx;
  const lines = [
    '# ' + page.title,
    '',
    page.description,
    '',
    '[' + t.render + '](' + base + page.path + ') · [' + t.guide + '](' + project + '#threejs)',
    '',
  ];
  const code = String.fromCharCode(96).repeat(3);
  if (page.effect) {
    const { effect, rows } = groups[0];
    lines.push('ID  ' + effect.id, '', t.setup, '', t.unitySetup, '', '[Agent skill](' + project + '/tree/main/skills/tavlei-fx)', '');
    lines.push('[' + t.eventLabel + ' · JSON](' + base + 'en/effects/' + effect.id + '/events.json)', '');
    for (const r of rows) {
      lines.push(
        '## ' + pretty(r.style),
        '',
        r.elements.join(', '),
        '',
        'three.js',
        '',
        code + 'js',
        exampleText(r, r.element, 'three'),
        code,
        '',
        '[Unity 6 URP](' + project + '#unity)',
        '',
        code + 'csharp',
        exampleText(r, r.element, 'unity'),
        code,
        '',
      );
      lines.push(
        '[' + t.source + '](' + r.source + ') · [' + t.filename + '](' + r.definition + ')',
        '',
        t.duration + '  ' + r.duration + ' s',
        t.phase + '  ' + r.phases.join(' → '),
        '',
      );
      if (r.files.length)
        lines.push(
          '### ' + t.provenance,
          '',
          ...r.files.map((file) => '- [' + file + '](' + base + 'assets/' + file + '.provenance.json)'),
          '',
        );
    }
    if (related.length) lines.push('## ' + t.related, '');
  }
  for (const { effect: e } of page.effect ? related : groups)
    lines.push('- [' + e.id + ' · ' + roles[e.role].name + '](' + base + effectPath(l, e) + 'index.md)');
  lines.push('', '[MIT](' + project + '/blob/main/LICENSE) · [GitHub](' + project + ')');
  return lines.join('\n') + '\n';
}
function sortedOptions(names, data) {
  return [...names].map((id) => [id, data[id]?.name || pretty(id)]).sort((a, b) => a[1].localeCompare(b[1], 'en'));
}
export function buildPublic(data, registry) {
  const config = { ...DEFAULT_CONFIG, base };
  const pages = buildPages(data, config),
    files = new Map();
  const all = data.effects
    .map((effect) => {
      const rows = effect.styles
        .map((style) => {
          const key = effect.id + '/' + style.name,
            row = registry.get(key);
          if (!row || !row.elements.includes(row.element) || row.id !== effect.id)
            throw Error('Missing definition ' + key);
          return row;
        })
        .sort(
          (a, b) =>
            Number(b.style === (choice[effect.id] || 'toon')) - Number(a.style === (choice[effect.id] || 'toon')),
        );
      return { effect, rows };
    })
    .sort((a, b) => rank(a.effect.id) - rank(b.effect.id) || a.effect.id.localeCompare(b.effect.id, 'en'));
  const lookup = new Map(all.map((g) => [g.effect.id, g]));
  const roleNames = sortedOptions(new Set(all.map((g) => g.effect.role)), data.roles);
  const elementNames = sortedOptions(new Set(all.flatMap((g) => g.effect.elements)), data.elements);
  const full = [];
  for (const source of pages) {
    const l = source.lang || 'en',
      t = publicText[l],
      page = { ...source };
    const groupId = page.groupKey.split(':')[1];
    const match = (g) =>
      page.kind === 'role'
        ? g.effect.role === groupId
        : page.kind === 'element'
          ? g.effect.elements.includes(groupId)
          : true;
    const groups = page.effect ? [lookup.get(page.effect.id)] : all.filter(match);
    const related = page.effect
      ? all
          .filter((g) => g.effect.role === page.effect.role && g.effect.id !== page.effect.id)
          .sort(
            (a, b) =>
              Number(b.effect.elements.includes(groups[0].rows[0].element)) -
              Number(a.effect.elements.includes(groups[0].rows[0].element)),
          )
          .slice(0, 4)
      : [];
    if (!groups.length) throw Error('Empty page ' + page.path);
    const title = page.effect
      ? pretty(page.effect.variant) + ' · ' + data.roles[page.effect.role].name
      : page.kind === 'role'
        ? data.roles[groupId].name
        : page.kind === 'element'
          ? data.elements[groupId].name
          : page.kind === 'catalog'
            ? t.full
            : t.title;
    page.title = title + ' | Tavlei FX';
    page.description = page.effect
      ? [
          title,
          groups[0].rows.map((r) => pretty(r.style)).join(' / '),
          page.effect.elements.map(pretty).join(' · '),
          t.previews,
        ].join(' · ')
      : title + ' · ' + groups.length + ' ' + t.total + '. ' + t.claim;
    // Human translations are still pending for the secondary-language pages.
    if (page.kind === 'root') page.noindex = true;
    const ctx = {
      l,
      t,
      all,
      groups,
      related,
      roles: data.roles,
      els: data.elements,
      roleNames,
      elementNames,
      alts: alternates(page, pages, base),
      config,
      page,
    };
    const md = markdown(ctx);
    files.set(page.path + 'index.html', document(ctx));
    files.set(page.path + 'index.md', md);
    if (page.effect && l === 'en') full.push(md);
  }
  files.set('llms-full.txt', full.join('\n---\n\n'));
  const mdIndex = [
    '# Tavlei FX',
    '',
    '> 3D game effects for coding agents. Use one effect ID in Unity 6 URP or three.js. WebGL previews run in three.js. Unity visual parity is under review.',
    '',
    '- [Agent instructions](' + project + '/tree/main/skills/tavlei-fx)',
    '- [Find an effect with CLI or MCP](' + project + '/tree/main/tools/cli)',
    '- [Unity installation and C# examples](' + project + '#unity)',
    '- [three.js installation and Vite setup](' + project + '#threejs)',
    '- [All ' + all.length + ' effects](' + base + 'en/effects/index.md)',
    '- [JSON index](' + base + 'index.json) · [Example response](' + base + 'en/effects/projectile/orb/index.json)',
    '- [Gameplay examples](' + base + 'en/effects/nova/ring/events.json) · For a known ID, read en/effects/{role}/{variant}/events.json. Match style, element and event. Use task for timing, three or unity for code, and link for the preview.',
    '- [All example calls](' + base + 'llms-full.txt)',
    '- [Additional studies in review](' + arena + '/preview/)',
    '',
    '## Inspect a match',
    '',
    '- [Compare motion offline with MCP](' + project + '/tree/main/tools/cli#desktop-bundle)',
    '- [Time an impact on a moving target](' + arena + '/guides/projectile-impact/)',
    '- [Prevent z-fighting on flat ground in three.js](' + arena + '/guides/ground-contact/)',
    '- [Attach wings to an actor](' + arena + '/guides/moving-wings/)',
    '- [Place a print at each step](' + arena + '/guides/footfalls/)',
    '- [Aim a falling tree and time two contacts](' + arena + '/guides/tree-fall/)',
    '- [Interrupt an animated model at the current pose](' + arena + '/guides/model-break/)',
    '- [Attach a three.js effect to a point on a local GLB](' + arena + '/place/)',
    '- [Reverse four linked GLB animations in three.js](' + arena + '/guides/owl-gate/)',
    '- [Play five waves, replay hits and copy calls for three.js or Unity](' + arena + '/harbor/)',
    '- [Aim a tower at a moving bullseye in three.js](' + arena + '/guides/lead-shot/)',
    '- [Animated GLB previews, clip times, named events and sockets](' + arena + '/models/models.json)',
    '',
    '## Roles',
    '',
    ...roleNames.map(([id, n]) => '- [' + n + '](' + base + rolePath('en', id) + 'index.md)'),
    '',
    '## Elements',
    '',
    ...elementNames.map(([id, n]) => '- [' + n + '](' + base + elementPath('en', id) + 'index.md)'),
    '',
  ];
  files.set('llms.txt', mdIndex.join('\n'));
  // Include only canonical indexable pages in the sitemap, plus links to sibling translations.
  const xml = renderSitemap(pages, config);
  const indexable = new Set(pages.filter((p) => !p.noindex && p.kind !== 'root').map((p) => base + p.path));
  files.set(
    'sitemap.xml',
    xml.replace(/  <url>[\s\S]*?<\/url>\n/g, (block) =>
      indexable.has(block.match(/<loc>([^<]+)<\/loc>/)?.[1]) ? block : '',
    ),
  );
  files.set('robots.txt', 'User-agent: *\nAllow: ' + prefix + '\nSitemap: ' + base + 'sitemap.xml\n');
  files.set('icon.svg', mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" fill="#ffce8f" '));
  const errors = validate(files, base, [project, arena]);
  if (errors.length) throw Error(errors.slice(0, 8).join('\n'));
  return { files, pages, all };
}
