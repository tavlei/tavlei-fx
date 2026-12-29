import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../src/core';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/mcp';

async function connect(read?: import('../src/frames').FrameReader) {
  const server = createServer(undefined, read);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0.0.0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}
const json = (r: unknown) => JSON.parse((r as { content: { text: string }[] }).content[0]!.text);

describe('MCP server', () => {
  it('lists tools with short descriptions', async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      'find_effect',
      'list_combos',
      'list_effects',
      'show_combo',
      'show_effect',
    ]);
    for (const t of tools) {
      expect((t.description ?? '').length).toBeLessThan(500);
      expect(t.inputSchema.properties?.frames).toBeUndefined();
    }
  });
  it('attaches local samples only on an explicit request in a visual client', async () => {
    const calls: string[] = [];
    const client = await connect(({ registryKey, element }) => {
      calls.push(registryKey + ':' + element);
      return { steps: [6, 15, 30], jpeg: Buffer.from(registryKey + element).toString('base64') };
    });
    try {
      const { tools } = await client.listTools();
      expect(
        tools
          .filter((t) => t.inputSchema.properties?.frames)
          .map((t) => t.name)
          .sort(),
      ).toEqual(['find_effect', 'show_effect']);
      const name = 'find_effect';
      const phrase = 'projectile/orb:ice';
      const plain = await client.callTool({ name, arguments: { phrase } });
      expect(plain.content).toHaveLength(1);
      expect(calls).toHaveLength(0);
      const visual = await client.callTool({ name, arguments: { phrase, frames: true } });
      expect(visual.structuredContent).toEqual(plain.structuredContent);
      expect(json(visual)).toEqual(json(plain));
      expect(visual.content).toEqual([
        expect.objectContaining({ type: 'text' }),
        { type: 'text', text: 'projectile/orb/toon · ice · three.js WebGL · 0.10 s, 0.25 s, 0.50 s' },
        {
          type: 'image',
          mimeType: 'image/jpeg',
          data: Buffer.from('projectile/orb/toonice').toString('base64'),
        },
      ]);
      expect(calls).toEqual(['projectile/orb/toon:ice']);
      const pair = await client.callTool({
        name: 'show_effect',
        arguments: { id: 'aura/wings', frames: true },
      });
      expect(json(pair).examples.length).toBeGreaterThan(1);
      expect(pair.content).toHaveLength(1 + json(pair).examples.length * 2);
      expect(calls.slice(1)).toEqual(
        json(pair).examples.map(
          (e: { registryKey: string; element: string }) => e.registryKey + ':' + e.element,
        ),
      );
      const before = calls.length;
      for (const id of ['no/match', '../../anything', 'aura/wings:../../any']) {
        expect(
          (await client.callTool({ name: 'show_effect', arguments: { id, frames: true } })).isError,
        ).toBe(true);
      }
      expect(calls).toHaveLength(before);
    } finally {
      await client.close();
    }
  });
  it('answers a gameplay request and attaches frames only to a compatible result', async () => {
    const client = await connect(() => ({ steps: [6, 15, 30], jpeg: 'AAAA' }));
    try {
      const name = 'find_effect';
      const request = { phrase: 'aura/wings:fire', style: 'realistic', frames: true };
      const reply = await client.callTool({ name, arguments: { ...request, event: 'flight' } });
      expect(reply.structuredContent).toEqual(json(reply));
      expect(json(reply).example.gameplay.event).toBe('flight');
      expect(reply.content).toHaveLength(3);
      const bad = await client.callTool({ name, arguments: { ...request, event: 'landing' } });
      expect(bad.isError).toBe(true);
      expect(json(bad).eventError).toContain('Available events: flight');
      expect(bad.content).toHaveLength(1);
    } finally {
      await client.close();
    }
  });
  it('keeps an exact poster link when a local image is missing', async () => {
    const client = await connect(() => undefined);
    try {
      const reply = await client.callTool({
        name: 'show_effect',
        arguments: { id: 'projectile/orb:ice', frames: true },
      });
      expect(reply.isError).toBeFalsy();
      expect(reply.content).toEqual([
        expect.objectContaining({ type: 'text' }),
        { type: 'text', text: expect.stringContaining('catalog/thumbs/projectile/orb/toon.ice.png') },
      ]);
    } finally {
      await client.close();
    }
  });
  it('lists combos and returns only selected layers, code and package assets', async () => {
    const c = await connect();
    const list = json(await c.callTool({ name: 'list_combos', arguments: {} }));
    expect(list.combos).toHaveLength(8);
    expect(list.combos).toContainEqual({ key: 'void', title: 'Singularity', layers: ['Black hole', 'Portal', 'Shockwave'] });
    const show = (selection: string) => c.callTool({ name: 'show_combo', arguments: { selection } });
    const portal = json(await show('https://example.invalid/?show=void&layers=010&unused=BADINPUT'));
    expect(portal.layers).toEqual(['Portal']);
    expect(portal.registryKeys).toEqual(['portal/ground/realistic']);
    expect(json(await show('?show=meteor&layers=10')).registryKeys).toEqual(['explosion/large/realistic', 'sky_strike/meteor/realistic']);
    expect(portal.textures).toEqual(['assets/textures/flipbooks/k6lite/portal_swirl_violet_s633.png']);
    expect(portal.source).toContain('portal/ground');
    expect(portal.source).not.toMatch(/BADINPUT|black_hole|shockwave|import type/);
    expect(json(await show('Meteorfall')).source).toContain('explosion/large');
    for (const bad of ['unknown', '?show=void&layers=000', '?show=void&show=wings']) {
      expect((await show(bad)).isError).toBe(true);
    }
    await c.close();
  });
  it('exposes every nonempty remix as validated structured content matching the module', async () => {
    const c = await connect();
    try {
      const { tools } = await c.listTools();
      for (const name of ['list_combos', 'show_combo']) {
        expect(tools.find(t => t.name === name)?.outputSchema?.type).toBe('object');
      }
      const list = await c.callTool({ name: 'list_combos', arguments: {} });
      expect(list.structuredContent).toEqual(json(list));
      for (const { key, layers } of json(list).combos) {
        for (let i = 1; i < 2 ** layers.length; i++) {
          const bits = i.toString(2).padStart(layers.length, '0');
          const selection = '?show=' + key + '&layers=' + bits;
          const res = await c.callTool({ name: 'show_combo', arguments: { selection } });
          const data = json(res);
          expect(res.structuredContent).toEqual(data);
          const calls = [...String(data.source).matchAll(/fx\.(?:loop|play)\('([^']+)'.*?style: '([^']+)'/g)];
          const keys = calls.map(([, id, style]) => id!.split(':')[0] + '/' + style);
          expect(data.registryKeys).toEqual([...new Set(keys)].sort());
          expect(data.layers).toEqual(layers.filter((_: string, n: number) => bits[n] === '1'));
          expect(data.preset).toBe(bits.includes('0') ? selection : '?show=' + key);
          expect(data.source).toContain('at = [' + data.origin.join(', ') + ']');
          expect(data.loopCount).toBe(data.source.split('fx.loop(').length - 1);
        }
      }
    } finally { await c.close(); }
  }, 20_000);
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
  it('returns the same game calls as show_effect on a single natural-language request', async () => {
    const c = await connect();
    try {
      for (const phrase of ['крылья огня', 'ice nova', 'fireball', 'status/burn:fire', 'ブラックホール']) {
        const response = await c.callTool({ name: 'find_effect', arguments: { phrase, limit: 1 } });
        const { example, hits } = json(response);
        expect(response.structuredContent).toEqual(json(response));
        const [hit] = hits;
        expect(example.registryKey).toBe(hit.id + '/' + hit.style);
        const show = json(await c.callTool({ name: 'show_effect', arguments: { id: hit.id + ':' + hit.element } }));
        expect(show.examples).toContainEqual(example);
        expect(example.unity.source).toContain(hit.id);
        expect(example.source).toContain(hit.id);
      }
      const missed = await c.callTool({ name: 'find_effect', arguments: { phrase: 'typo/no_such_effect' } });
      expect(missed.isError).toBe(true);
      expect(json(missed).example).toBeUndefined();
    } finally { await c.close(); }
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
