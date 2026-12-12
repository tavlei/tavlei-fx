import { HREFLANG, LANGS, type Lang, type SiteConfig } from './config';
import type { Effect, SiteData } from './data';
import { T } from './i18n';

export type Block =
  | { t: 'h1' | 'h2' | 'p' | 'slot'; text: string }
  | { t: 'ul'; items: { text: string; href?: string }[] };

export type Kind = 'root' | 'home' | 'catalog' | 'role' | 'element' | 'effect';

export interface Page {
  /** Path under the site base, '' or ending with '/'. HTML is `<path>index.html`, twin is `<path>index.md`. */
  path: string;
  lang: Lang | null;
  kind: Kind;
  /** Language-independent key; pages with equal groupKey are translations of each other. */
  groupKey: string;
  title: string;
  description: string;
  blocks: Block[];
  noindex: boolean;
  crumbs: { name: string; path: string }[];
  keywords: string[];
  effect?: Effect;
}

export const LANG_NAMES: Record<Lang, string> = { en: 'English', ru: 'Русский', zh: '简体中文', ja: '日本語' };

export const rolePath = (l: Lang, role: string) => `${l}/effects/${role}/`;
export const elementPath = (l: Lang, el: string) => `${l}/elements/${el}/`;
export const effectPath = (l: Lang, e: Effect) => `${l}/effects/${e.role}/${e.variant}/`;
const human = (s: string) => s.replace(/_/g, ' ');
const list = (xs: string[]) => xs.join(', ');

export function buildPages(data: SiteData, cfg: SiteConfig): Page[] {
  const pages: Page[] = [];
  const noindexLang = (l: Lang) => cfg.noindexLangs.includes(l);
  const elName = (id: string) => data.elements[id]?.name ?? human(id);
  const roleName = (id: string) => data.roles[id]?.name ?? human(id);
  const roleIds = [...new Set(data.effects.map((e) => e.role))].sort();
  const elementIds = [...new Set(data.effects.flatMap((e) => e.elements))].sort();

  pages.push({
    path: '', lang: null, kind: 'root', groupKey: 'home', title: 'tavlei-fx', noindex: false, crumbs: [], keywords: [],
    description: `tavlei-fx: ${T.en.titleSuffix}.`,
    blocks: [
      { t: 'h1', text: 'tavlei-fx' },
      { t: 'p', text: T.en.titleSuffix },
      { t: 'ul', items: LANGS.map((l) => ({ text: LANG_NAMES[l], href: `${l}/` })) },
      { t: 'ul', items: [{ text: T.en.agentsLine, href: 'llms.txt' }] },
    ],
  });

  for (const l of LANGS) {
    const s = T[l];
    const ni = noindexLang(l);
    const homeCrumb = { name: s.home, path: `${l}/` };
    const catCrumb = { name: s.catalog, path: `${l}/effects/` };
    const agents: Block = { t: 'ul', items: [{ text: s.agentsLine, href: 'llms.txt' }] };

    pages.push({
      path: `${l}/`, lang: l, kind: 'home', groupKey: 'home', noindex: ni, crumbs: [],
      title: `${s.siteName}: ${s.titleSuffix}`, description: `${s.siteName}: ${s.titleSuffix}. ${s.countLine(data.effects.length)}`,
      keywords: [],
      blocks: [
        { t: 'h1', text: `${s.siteName}: ${s.titleSuffix}` },
        { t: 'p', text: s.countLine(data.effects.length) },
        { t: 'ul', items: [{ text: s.catalog, href: `${l}/effects/` }] },
        { t: 'h2', text: s.rolesHeading },
        { t: 'ul', items: roleIds.map((r) => ({ text: roleName(r), href: rolePath(l, r) })) },
        { t: 'h2', text: s.elementsHeading },
        { t: 'ul', items: elementIds.map((e) => ({ text: elName(e), href: elementPath(l, e) })) },
        agents,
      ],
    });

    const catBlocks: Block[] = [{ t: 'h1', text: s.catalog }, { t: 'p', text: s.countLine(data.effects.length) }];
    for (const r of roleIds) {
      catBlocks.push({ t: 'h2', text: roleName(r) });
      catBlocks.push({ t: 'ul', items: data.effects.filter((e) => e.role === r).map((e) => ({ text: human(e.variant), href: effectPath(l, e) })) });
    }
    catBlocks.push(agents);
    pages.push({
      path: `${l}/effects/`, lang: l, kind: 'catalog', groupKey: 'catalog', noindex: ni, crumbs: [homeCrumb], keywords: [],
      title: `${s.catalog} | ${s.siteName}`, description: `${s.catalog}. ${s.countLine(data.effects.length)}`, blocks: catBlocks,
    });

    const hub = (kind: 'role' | 'element', id: string, name: string, desc: string | undefined, effects: Effect[]) => {
      const what = `${name}`;
      pages.push({
        path: kind === 'role' ? rolePath(l, id) : elementPath(l, id), lang: l, kind, groupKey: `${kind}:${id}`,
        noindex: ni || effects.length < cfg.hubMinEffects, crumbs: [homeCrumb, ...(kind === 'role' ? [catCrumb] : [])], keywords: [],
        title: `${what} ${s.effectsWord} | ${s.siteName}: ${s.titleSuffix}`, description: s.hubIntro(what, effects.length),
        blocks: [
          { t: 'h1', text: `${what}: ${s.effectsWord}` },
          { t: 'p', text: s.hubIntro(what, effects.length) },
          ...(desc ? [{ t: 'p', text: desc } as Block] : []),
          { t: 'ul', items: effects.map((e) => ({ text: `${human(e.variant)} (${roleName(e.role)})`, href: effectPath(l, e) })) },
          agents,
        ],
      });
    };
    for (const r of roleIds) hub('role', r, roleName(r), data.roles[r]?.description, data.effects.filter((e) => e.role === r));
    for (const el of elementIds) hub('element', el, elName(el), data.elements[el]?.description, data.effects.filter((e) => e.elements.includes(el)));

    for (const e of data.effects) {
      const role = data.roles[e.role];
      const name = `${human(e.variant)} (${roleName(e.role)})`;
      const syn = e.synonyms[l];
      const similar = data.effects
        .filter((o) => o.role === e.role && o.id !== e.id)
        .sort((a, b) => Number(b.elements.some((x) => e.elements.includes(x))) - Number(a.elements.some((x) => e.elements.includes(x))) || a.id.localeCompare(b.id))
        .slice(0, 6);
      const details: { text: string; href?: string }[] = [
        { text: `${s.roleHub}: ${roleName(e.role)}`, href: rolePath(l, e.role) },
      ];
      if (role?.attach?.length) details.push({ text: `${s.attachLabel}: ${list(role.attach)}` });
      if (role?.lifecycle) details.push({ text: `${s.lifecycleLabel}: ${human(role.lifecycle)}` });
      if (role?.phases?.length) details.push({ text: `${s.phasesLabel}: ${list(role.phases)}` });
      if (role?.anatomy?.length) details.push({ text: `${s.layersLabel}: ${list(role.anatomy)}` });
      const intro = `${name} ${s.forEngines}, ${s.licenseMit}. ${s.elementsLabel}: ${list(e.elements.map(elName))}.`;
      const blocks: Block[] = [
        { t: 'h1', text: name },
        { t: 'p', text: intro },
        { t: 'slot', text: s.videoPlaceholder },
        { t: 'p', text: `${s.elementsLabel}: ${list(e.elements.map(elName))}` },
        { t: 'ul', items: e.elements.map((x) => ({ text: elName(x), href: elementPath(l, x) })) },
        { t: 'p', text: s.stylesLabel },
        { t: 'ul', items: e.styles.map(style => ({
          text: `${human(style.name)} — ${list(style.elements.map(elName))}`,
        })) },
        { t: 'p', text: `${s.intensityLabel}: ${list(e.intensities.map(human))}` },
        { t: 'h2', text: s.codeHeading },
        { t: 'slot', text: s.codePlaceholder },
        { t: 'h2', text: s.detailsHeading },
        ...(role?.description ? [{ t: 'p', text: role.description } as Block] : []),
        { t: 'ul', items: details },
      ];
      if (syn.length) blocks.push({ t: 'h2', text: s.alsoSearchedHeading }, { t: 'p', text: list(syn) });
      if (similar.length) {
        blocks.push({ t: 'h2', text: s.similarHeading }, { t: 'ul', items: similar.map((o) => ({ text: human(o.variant), href: effectPath(l, o) })) });
      }
      blocks.push({ t: 'h2', text: s.licenseHeading }, { t: 'p', text: s.licenseText }, { t: 'slot', text: s.provenancePlaceholder }, agents);
      pages.push({
        path: effectPath(l, e), lang: l, kind: 'effect', groupKey: `effect:${e.id}`, noindex: ni, effect: e,
        crumbs: [homeCrumb, catCrumb, { name: roleName(e.role), path: rolePath(l, e.role) }], keywords: syn,
        title: `${name} | ${s.siteName}: ${s.titleSuffix}`, description: intro, blocks,
      });
    }
  }
  return pages;
}

/** Alternates for a page: every language version plus x-default. Root is the x-default of the home group. */
export function alternates(page: Page, pages: Page[], base: string): { hreflang: string; url: string }[] {
  const group = pages.filter((p) => p.groupKey === page.groupKey);
  const out = group.filter((p) => p.lang).map((p) => ({ hreflang: HREFLANG[p.lang!], url: base + p.path }));
  const def = group.find((p) => p.kind === 'root') ?? group.find((p) => p.lang === 'en');
  if (def) out.push({ hreflang: 'x-default', url: base + def.path });
  return out;
}
