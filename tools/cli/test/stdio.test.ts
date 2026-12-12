import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const bin = fileURLToPath(new URL('../bin/tavlei-fx.mjs', import.meta.url));

it('serves sequential MCP requests and exits cleanly on stdin EOF', async () => {
  const child = spawn(process.execPath, [bin, 'mcp'], { timeout: 15_000, cwd: tmpdir() });
  const closed = once(child, 'close');
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let diagnostics = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { diagnostics += chunk; });
  const send = (message: object) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
  const receive = async () => {
    const line = await lines.next();
    if (line.done) throw new Error('MCP server closed before responding: ' + diagnostics);
    return JSON.parse(line.value);
  };

  try {
    send({
      id: 1, method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1' } },
    });
    expect(await receive()).toMatchObject({ id: 1, result: { serverInfo: { name: 'tavlei-fx' } } });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    expect(await receive()).toMatchObject({
      id: 2, result: { tools: expect.arrayContaining([expect.objectContaining({ name: 'find_effect' })]) },
    });
    send({ id: 3, method: 'tools/call', params: {
      name: 'show_combo', arguments: { selection: '?show=void&layers=010', language: 'ts' },
    } });
    const response = await receive();
    expect(response.result.isError, JSON.stringify(response)).not.toBe(true);
    const combo = JSON.parse(response.result.content[0].text);
    expect(combo.source).toContain("import type { Fx } from 'tavlei-fx/game'");
    expect(combo.textures).toHaveLength(1);
    expect(response.result.structuredContent).toEqual(combo);
    expect(combo).toMatchObject({ preset: '?show=void&layers=010', origin: [0, 0.025, 0], loopCount: 1 });
    child.stdin.end();
    expect(await closed, diagnostics).toEqual([0, null]);
    expect(diagnostics).toBe('');
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}, 20_000);
