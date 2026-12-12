import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { findEffects, listEffects, loadCore, showEffect, type Core } from './core';

const text = (v: unknown, isError = false) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(v, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

export function createServer(core: Core = loadCore()): McpServer {
  const server = new McpServer({ name: 'tavlei-fx', version: '0.0.0' });

  server.registerTool(
    'find_effect',
    {
      description:
        'Search the tavlei-fx game VFX catalog by a plain phrase (English, Russian, Chinese, Japanese) or an exact role/variant[:element] ID. Call this before writing your own particle system: if a hit fits, use it. Example: "ice nova around the player". Returns ranked hits (id, element, style, intensity); empty hits come with didYouMean.',
      inputSchema: {
        phrase: z.string().describe('what the effect is or does, e.g. "fireball"'),
        style: z.string().optional().describe('art style filter, e.g. "toon"'),
        limit: z.number().int().positive().optional().describe('max hits, default 5'),
      },
    },
    async ({ phrase, style, limit }) => {
      const r = findEffects(core, phrase, { style, limit });
      return text(r, r.hits.length === 0);
    },
  );

  server.registerTool(
    'show_effect',
    {
      description:
        'Show playable element/style pairs in variants, ranked intensities in cells, and source files in authored. A playable variant may have no catalog cell. Use after find_effect to check it exists before relying on it. Example id: "projectile/orb" or the short form "projectile/orb:fire". Unknown id returns an error with didYouMean.',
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
      inputSchema: { role: z.string().optional().describe('role filter, e.g. "nova", "projectile"') },
    },
    async ({ role }) => {
      const r = listEffects(core, { role });
      return text(r, !!role && r.effects.length === 0);
    },
  );

  return server;
}

export async function serveStdio(): Promise<void> {
  await createServer().connect(new StdioServerTransport());
}
