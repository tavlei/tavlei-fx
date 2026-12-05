import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { key } from './helpers';

export const CANARY = 'canary-key-0123456789abcdef';

export function png(path: string, w: number, h: number, rgb: [number, number, number] = [20, 20, 30]): void {
  const p = new PNG({ width: w, height: h });
  for (let i = 0; i < w * h; i++) {
    p.data[i * 4] = rgb[0]; p.data[i * 4 + 1] = rgb[1]; p.data[i * 4 + 2] = rgb[2]; p.data[i * 4 + 3] = 255;
  }
  writeFileSync(path, PNG.sync.write(p));
}

/** A temp repo root with one effect, the style guide, the rubric, a key file and two sheets. */
export function fixture(sheet: [number, number] = [600, 450]) {
  const root = mkdtempSync(join(tmpdir(), 'fx-t7-'));
  mkdirSync(join(root, `effects/${key.id}`), { recursive: true });
  writeFileSync(join(root, `effects/${key.id}/${key.style}.fx.json`), '{"a":1}');
  mkdirSync(join(root, 'docs/style'), { recursive: true });
  writeFileSync(join(root, `docs/style/${key.style}.md`), '# Style guide: toon\nflat bands.');
  writeFileSync(join(root, 'docs/style/critic-rubric.md'), '# Critic rubric\nScore each criterion 0-10');
  const keyFile = join(root, 'key.txt');
  writeFileSync(keyFile, CANARY + '\n');
  const darkSheet = join(root, 'dark.png');
  const lightSheet = join(root, 'light.png');
  png(darkSheet, sheet[0], sheet[1]);
  png(lightSheet, sheet[0], sheet[1], [200, 200, 204]);
  return { root, keyFile, darkSheet, lightSheet, env: { OPENROUTER_KEY_FILE: keyFile } };
}

export type Seen = { url: string; headers: IncomingMessage['headers']; body: any };

/** A fake HTTP server; `handler` returns [status, body] per request. */
export async function fakeServer(handler: (seen: Seen, n: number) => [number, unknown] | Promise<[number, unknown]>) {
  const seen: Seen[] = [];
  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const s: Seen = { url: req.url ?? '', headers: req.headers, body: raw ? JSON.parse(raw) : null };
      seen.push(s);
      const [status, body] = await handler(s, seen.length);
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(typeof body === 'string' ? body : JSON.stringify(body));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as { port: number }).port;
  return { seen, url: `http://127.0.0.1:${port}`, close: () => new Promise<void>((r) => { server.close(() => r()); server.closeAllConnections?.(); }) };
}
