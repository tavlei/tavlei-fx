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

export function createServer(core: Core = loadCore()): McpServer {
  const version = typeof __TAVLEI_CLI_VERSION__ === 'string' ? __TAVLEI_CLI_VERSION__ : '0.0.0';
  const server = new McpServer({ name: 'tavlei-fx', version });

  server.registerTool(
    'find_effect',
    {
      description:
        'Search 3D game effects in English, Russian, Chinese or Japanese, or by role/variant[:element]. Returns ranked hits and an example for the first match with a three.js call in source, Unity 6 URP C# in unity.source, optional cleanup, registryKey, assets and preview. Check hits[0].matched before applying a partial match. Empty results include didYouMean.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: {
        phrase: z.string().describe('what the effect is or does, e.g. "fireball"'),
        style: z.string().optional().describe('art style filter, e.g. "toon"'),
        limit: z.number().int().positive().optional().describe('max hits, default 5'),
      },
    },
    async ({ phrase, style, limit }) => {
      const r = lookup(core, phrase, { style, limit });
      return r.hits.length ? structured(r) : text(r, true);
    },
  );

  server.registerTool(
    'show_effect',
    {
      description:
        'Check an ID such as "projectile/orb:fire". Returns available styles and elements (variants), ranked intensities (cells), source files (authored), and examples with three.js source, Unity C# (unity.source), cleanup, registryKey, assets and preview. Omit :element for each style\'s default. A playable variant may have no ranked cell.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: { id: z.string().describe('role/variant, optionally :element, e.g. "projectile/orb:fire"') },
    },
    async ({ id }) => {
      const r = showEffect(core, id);
      return text(r, !r.ok);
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

export async function serveStdio(): Promise<void> {
  await createServer().connect(new StdioServerTransport());
}
