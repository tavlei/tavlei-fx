import type { FrameReader } from './frames';
import type { EffectExample } from './example.mjs';
import { listCombos, showCombo } from './arena.mjs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { lookup, listEffects, loadCore, showEffect, type Core } from './core';

declare const __TAVLEI_CLI_VERSION__: string;

const text = (v: unknown, isError = false) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(v, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

const combo = { key: z.string(), title: z.string(), layers: z.array(z.string()) };
const language = z.enum(['js', 'ts']);
const structured = (data: Record<string, unknown>) => ({ ...text(data), structuredContent: data });

function illustrate<T extends ReturnType<typeof text>>(
  result: T,
  examples: EffectExample[],
  read?: FrameReader,
) {
  if (!read) return result;
  const pictures = examples.flatMap((example) => {
    const strip = read(example);
    if (!strip)
      return [
        {
          type: 'text' as const,
          text:
            'Offline frames unavailable for ' + example.registryKey + '. Still image at ' + example.poster,
        },
      ];
    const seconds = strip.steps.map((step) => (step / 60).toFixed(2) + ' s').join(', ');
    return [
      {
        type: 'text' as const,
        text: example.registryKey + ' · ' + example.element + ' · three.js WebGL · ' + seconds,
      },
      { type: 'image' as const, mimeType: 'image/jpeg', data: strip.jpeg },
    ];
  });
  return { ...result, content: [...result.content, ...pictures] };
}

export function createServer(core: Core = loadCore(), read?: FrameReader): McpServer {
  const frames = z
    .boolean()
    .optional()
    .describe('Attach local WebGL frames in time order for each returned example. Default false.');
  const search = z.object({
    phrase: z.string().describe('what the effect is or does, e.g. "fireball"'),
    style: z.string().optional().describe('art style filter, e.g. "toon"'),
    event: z.string().min(1).max(32).optional().describe('Set the gameplay hook for the top hit, e.g. "landing". See show_effect examples[].events. Otherwise inferred from the phrase when unambiguous.'),
    limit: z.number().int().positive().optional().describe('max hits, default 5'),
    frames,
  });
  const details = z.object({
    id: z.string().describe('role/variant, optionally :element, e.g. "projectile/orb:fire"'),
    event: z.string().min(1).max(32).optional().describe('Limit examples and frames to styles that support this event, e.g. "launch".'),
    frames,
  });
  const version = typeof __TAVLEI_CLI_VERSION__ === 'string' ? __TAVLEI_CLI_VERSION__ : '0.0.0';
  const server = new McpServer({ name: 'tavlei-fx', version });

  server.registerTool(
    'find_effect',
    {
      description:
        'Find a 3D effect in English, Russian, Chinese or Japanese, or by role/variant[:element]. Check hits[0].matched. The first example has three.js source, Unity 6 URP unity.source, cleanup, assets and preview. For a supported event, example.gameplay has the task, three and unity code and a link. An incompatible event returns eventError with options. Empty results include didYouMean.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: read ? search : search.omit({ frames: true }),
    },
    async ({ phrase, style, limit, event, frames }: z.infer<typeof search>) => {
      const r = lookup(core, phrase, { style, limit, event });
      if (!r.hits.length || r.eventError) return text(r, true);
      return illustrate(structured(r), r.example ? [r.example] : [], frames ? read : undefined);
    },
  );

  server.registerTool(
    'show_effect',
    {
      description:
        'Check an ID such as "projectile/orb:fire". Returns available styles and elements (variants), ranked intensities (cells), source files (authored), and examples with supported events, three.js source, Unity C# (unity.source), cleanup, registryKey, assets and preview. Omit :element for each style\'s default. A playable variant may have no ranked cell.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: read ? details : details.omit({ frames: true }),
    },
    async ({ id, event, frames }: z.infer<typeof details>) => {
      const r = showEffect(core, id, event);
      return r.ok ? illustrate(text(r), r.examples, frames ? read : undefined) : text(r, true);
    },
  );

  server.registerTool(
    'list_effects',
    {
      description:
        'List every effect id in the catalog with its variant count, optionally for one role. Use it to see what the library covers before deciding to build something custom. Example role: "nova".',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: { role: z.string().optional().describe('role filter, e.g. "nova", "projectile"') },
    },
    async ({ role }) => {
      const r = listEffects(core, { role });
      return text(r, !!role && r.effects.length === 0);
    },
  );

  server.registerTool(
    'list_combos',
    {
      description: 'List named three.js arena combos, their keys and ordered layers. Use show_combo to obtain one module or remix.',
      inputSchema: {},
      outputSchema: { combos: z.array(z.object(combo)) },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => structured(listCombos()),
  );

  server.registerTool(
    'show_combo',
    {
      description: 'Return a three.js playCombo module and package-relative PNG paths for a named arena combo or shared selection. No network or file writes. Pass your Fx instance and an optional position. Call the returned stop function when loops should end.',
      inputSchema: {
        selection: z.string().describe('Combo name, key or shared link, e.g. Singularity or ?show=void&layers=010'),
        language: language.optional().describe('Source language, default js'),
      },
      outputSchema: {
        ...combo, language, source: z.string(), textures: z.array(z.string()),
        registryKeys: z.array(z.string()).describe('Required effect ID/style keys including impacts for a selective registry'),
        preset: z.string().describe('Portable arena query without host or unrelated parameters'),
        origin: z.array(z.number()).length(3).describe('Default x, y, z anchor of the first enabled layer'),
        loopCount: z.number().int().nonnegative().describe('Number of active loop handles stopped by the returned function'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ selection, language }) => {
      const result = showCombo(core.root, selection, language);
      return result ? structured(result) : text({ error: 'Invalid combo or layer selection. Use list_combos for names and layer order.' }, true);
    },
  );

  return server;
}

export async function serveStdio(read?: FrameReader): Promise<void> {
  await createServer(undefined, read).connect(new StdioServerTransport());
}
