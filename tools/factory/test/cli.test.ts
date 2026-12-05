import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nearest, runCli } from '../src/cli';

const dir = join(import.meta.dirname, 'fixtures/commands');
afterEach(() => vi.restoreAllMocks());

describe('cli', () => {
  it('unknown command suggests the nearest', async () => {
    const err = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    expect(await runCli(['quue'], dir)).toBe(1);
    const text = err.mock.calls.map((c) => String(c[0])).join('');
    expect(text).toContain('unknown command "quue". Did you mean "queue"?');
    expect(text).toContain('List: npm run factory -- help');
  });
  it('nearest picks the closest name', () => {
    expect(nearest('helo', ['queue', 'hello'])).toBe('hello');
  });
  it('runs a command by file name and passes the arguments', async () => {
    const out = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    expect(await runCli(['hello', 'a', 'b'], dir)).toBe(0);
    expect(out).toHaveBeenCalledWith('hello a b\n');
  });
  it('help lists the commands', async () => {
    const out = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    expect(await runCli(['help'], dir)).toBe(0);
    expect(String(out.mock.calls[0]![0])).toContain('hello, queue');
  });
});
