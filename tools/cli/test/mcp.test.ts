import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../src/core';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/mcp';

async function connect() {
  const server = createServer();
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0.0.0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}
const json = (r: unknown) => JSON.parse(((r as { content: { text: string }[] }).content[0]!).text);

describe('MCP server', () => {
  it('lists three tools with short descriptions', async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(['find_effect', 'list_effects', 'show_effect']);
    for (const t of tools) expect((t.description ?? '').length).toBeLessThan(500);
  });
  it('find_effect accepts only positive safe integer limits', async () => {
    const c = await connect();
    try {
      const find = (limit: number) => c.callTool({ name: 'find_effect', arguments: { phrase: 'ice nova', limit } });
      for (const limit of [0.5, 1.5, 0, -1, Number.MAX_SAFE_INTEGER + 1]) {
        expect((await find(limit)).isError).toBe(true);
      }
      expect(json(await find(1)).hits).toHaveLength(1);
      expect(json(await find(Number.MAX_SAFE_INTEGER)).hits.length).toBeGreaterThan(1);
    } finally {
      await c.close();
    }
  });
  it('find_effect', async () => {
    const c = await connect();
    const j = json(await c.callTool({ name: 'find_effect', arguments: { phrase: 'fireball', limit: 2 } }));
    expect(j.hits[0].id).toBe('projectile/orb');
  });
  it.each(['firestorm', 'gas explosion'])('find_effect resolves %s hits to authored FXIR', async (phrase) => {
    const c = await connect();
    const { hits } = json(await c.callTool({ name: 'find_effect', arguments: { phrase } }));
    expect(hits.length).toBeGreaterThan(0);
    for (const { id, style, element } of hits) {
      const fx = JSON.parse(readFileSync(join(repoRoot, 'effects', id, style + '.fx.json'), 'utf8'));
      expect(fx).toMatchObject({ id, style });
      expect(Object.hasOwn(fx.elements, element)).toBe(true);
    }
  });
  it('show_effect and its error', async () => {
    const c = await connect();
    const ok = json(await c.callTool({ name: 'show_effect', arguments: { id: 'projectile/orb:fire' } }));
    expect(ok.ok).toBe(true);
    const bad = await c.callTool({ name: 'show_effect', arguments: { id: 'projectle/orb' } });
    expect((bad as { isError?: boolean }).isError).toBe(true);
    expect(json(bad).didYouMean).toContain('projectile/orb');
  });
  it('list_effects', async () => {
    const c = await connect();
    const j = json(await c.callTool({ name: 'list_effects', arguments: { role: 'nova' } }));
    expect(j.effects.some((e: { id: string }) => e.id === 'nova/ring')).toBe(true);
  });
  it('show_effect lists the playable variants separately from ranked cells', async () => {
    const c = await connect();
    const r = json(await c.callTool({ name: 'show_effect', arguments: { id: 'weather/rain:neutral' } }));
    expect(r.variants).toContainEqual({ element: 'neutral', style: 'toon' });
    expect(r.variants.every((v: { element: string }) => v.element === 'neutral')).toBe(true);
  });
});
