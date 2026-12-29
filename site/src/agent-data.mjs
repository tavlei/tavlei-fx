// Static, versioned responses for clients that only need an HTTP GET.
// Keep the small index separate from the calls, localized aliases and asset paths.
import { z } from 'zod';
import { gameEvents } from '../../scripts/game-events.mjs';
import { callFor, endCall, unityExample, gameplayFor } from '../../scripts/effect-call.mjs';
import { assetsFor } from '../../scripts/fx-assets.mjs';

const name = z.string().regex(/^[a-z0-9_]+$/);
const id = z.string().regex(/^[a-z0-9_]+\/[a-z0-9_]+$/);
const url = z.url({ protocol: /^https$/ });
const metadata = {
  $schema: url,
  version: z.literal(1),
  license: z.literal('MIT'),
  sourceRevision: z.string().regex(/^[a-f0-9]{40}$/),
};
const summary = {
  style: name,
  elements: z.array(name).min(1),
  lifecycle: z.enum(['one_shot', 'loop', 'compound']),
  attach: z.array(name).min(1),
  perf: z.enum(['mobile', 'pc']),
};
const call = z.strictObject({ source: z.string().min(1), cleanup: z.string().min(1).optional() });
const example = z.strictObject({ element: name, preview: url, three: call, unity: call });
// Keep the strict v1 index and effect responses small and unchanged.
// A caller that wants event-specific snippets can request events.json.
const hook = z.strictObject({
  event: name,
  task: z.string().min(1),
  three: z.string().min(1),
  unity: z.string().min(1),
  link: url,
});
export const gameplaySchema = z.strictObject({
  ...metadata,
  id,
  effect: url,
  examples: z.array(z.strictObject({ style: name, element: name, events: z.array(hook) })).min(1),
});
const words = z.array(z.string());
export const effectSchema = z.strictObject({
  ...metadata,
  id,
  role: name,
  page: url,
  markdown: url,
  synonyms: z.strictObject({ en: words, ru: words, zh: words, ja: words }),
  variants: z
    .array(
      z.strictObject({
        ...summary,
        defaultElement: name,
        source: url,
        fxir: url,
        poster: url,
        assets: z.array(z.strictObject({ path: z.string().min(1), url, provenance: url })),
        examples: z.array(example).min(1),
      }),
    )
    .min(1),
});
export const indexSchema = z.strictObject({
  ...metadata,
  effects: z
    .array(
      z.strictObject({
        id,
        url,
        variants: z.array(z.strictObject(summary)).min(1),
      }),
    )
    .min(1),
});

export function buildAgentFiles(groups, base, sourceRevision, definition) {
  const files = new Map();
  function schema(path, type) {
    const $id = base + path;
    files.set(path, JSON.stringify({ $id, ...z.toJSONSchema(type, { target: 'draft-7' }) }, null, 2) + '\n');
    return { $schema: $id, version: 1, license: 'MIT', sourceRevision };
  }
  const index = { ...schema('index.schema.json', indexSchema), effects: [] };
  const meta = schema('effect.schema.json', effectSchema);
  const gameplay = schema('gameplay.schema.json', gameplaySchema);
  for (const { effect, rows } of groups) {
    const { id, role, synonyms } = effect;
    const path = 'en/effects/' + id + '/';
    const page = base + path;
    const item = { id, url: page + 'index.json', variants: [] };
    const variants = rows.map((row) => {
      const { style, elements, element, slug, lifecycle, source } = row;
      const fx = definition(slug);
      if (
        id !== fx.id ||
        style !== fx.style ||
        element !== fx.defaultElement ||
        lifecycle !== fx.taxonomy.lifecycle ||
        elements.length !== Object.keys(fx.elements).length ||
        !elements.includes(element) ||
        elements.some((key) => !Object.hasOwn(fx.elements, key)) ||
        new Set(elements).size !== elements.length
      )
        throw Error('Unmatched effect definition for ' + slug);
      const { attach, perf } = fx.taxonomy;
      const summary = { style, elements, lifecycle, attach, perf };
      item.variants.push(summary);
      return {
        ...summary,
        defaultElement: element,
        source,
        fxir: base + 'data/' + slug + '.json',
        poster: base + 'thumbs/' + slug + '.png',
        assets: assetsFor(fx)
          .sort()
          .map((file) => {
            const path = 'assets/' + file;
            return { path, url: base + path, provenance: base + path + '.provenance.json' };
          }),
        examples: elements.map((element) => ({
          element,
          preview: page + '?' + new URLSearchParams({ style, element }),
          three: { source: callFor(row, element), cleanup: endCall(row) },
          unity: unityExample(row, element),
        })),
      };
    });
    const detail = effectSchema.parse({
      ...meta,
      id,
      role,
      page,
      markdown: page + 'index.md',
      synonyms,
      variants,
    });
    files.set(path + 'index.json', JSON.stringify(detail, null, 2) + '\n');
    const examples = rows.flatMap((row) => {
      const choices = gameEvents(row);
      return row.elements.map((element) => ({
        style: row.style,
        element,
        events: choices.map((event) => gameplayFor(row, element, event)),
      }));
    });
    const hooks = gameplaySchema.parse({ ...gameplay, id, effect: item.url, examples });
    files.set(path + 'events.json', JSON.stringify(hooks) + '\n');
    index.effects.push(item);
  }
  index.effects.sort((a, b) => a.id.localeCompare(b.id, 'en'));
  files.set('index.json', JSON.stringify(indexSchema.parse(index)) + '\n');
  return files;
}
