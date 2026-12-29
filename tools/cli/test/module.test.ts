import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { artwork } from '../src/module.mjs';
import { repoRoot } from '../src/core';

const file = 'textures/toon/frost_flake.png';
const data = readFileSync(join(repoRoot, file));
const entry = { bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
const signal = new AbortController().signal;
const version = '0.1.0-preview.7';

describe('module artwork', () => {
  it('accepts the release bytes on disk and rejects a changed file', async () => {
    expect(await artwork(file, entry, version, repoRoot, signal)).toEqual(data);
    await expect(
      artwork(file, { ...entry, sha256: '0'.repeat(64) }, version, repoRoot, signal),
    ).rejects.toThrow('differs');
  });

  it('only asks for the exact public release asset when fetching', async () => {
    const remote = vi.fn(async () => new Response(new Uint8Array(data)));
    vi.stubGlobal('fetch', remote);
    try {
      await expect(artwork('../' + file, entry, version, undefined, signal)).rejects.toThrow('path');
      await expect(artwork(file, entry, 'main', undefined, signal)).rejects.toThrow('release');
      expect(remote).not.toHaveBeenCalled();
      expect(await artwork(file, entry, version, undefined, signal)).toEqual(data);
      expect(remote).toHaveBeenCalledOnce();
      expect(remote).toHaveBeenCalledWith(
        'https://raw.githubusercontent.com/tavlei/tavlei-fx/v' + version + '/' + file,
        { signal, redirect: 'error', credentials: 'omit' },
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('rejects unsuccessful, oversized and wrong but equally long responses', async () => {
    const remote = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 404 }))
      .mockResolvedValueOnce(new Response(new Uint8Array(entry.bytes + 1)))
      .mockResolvedValueOnce(new Response(new Uint8Array(entry.bytes)));
    vi.stubGlobal('fetch', remote);
    try {
      const get = () => artwork(file, entry, version, undefined, signal);
      await expect(get()).rejects.toThrow('HTTP 404');
      await expect(get()).rejects.toThrow('Oversized');
      await expect(get()).rejects.toThrow('differs');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
