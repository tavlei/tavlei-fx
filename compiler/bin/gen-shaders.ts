// Writes the generated shader outputs from the compiler (`npm run shaders:gen`), or checks they are current
// (`--check`, part of `npm run fx:check`).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emitHlsl } from '../src/emit-hlsl';
import { emitTsl } from '../src/emit-tsl';

/** Repo-relative path → generated content. */
export function shaderOutputs(): Record<string, string> {
  return {
    'runtimes/web/src/generated/tfx-nodes.ts': emitTsl(),
    'runtimes/unity/Shaders/TavleiFxParticle.shader': emitHlsl(),
  };
}

export function writeShaders(root: string): string[] {
  return Object.entries(shaderOutputs()).map(([rel, text]) => {
    const p = join(root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, text);
    return rel;
  });
}

/** Repo-relative paths whose file is missing or differs from the compiler output. */
export function checkShaders(root: string): string[] {
  return Object.entries(shaderOutputs())
    .filter(([rel, text]) => {
      try {
        return readFileSync(join(root, rel), 'utf8') !== text;
      } catch {
        return true;
      }
    })
    .map(([rel]) => rel);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  if (process.argv.includes('--check')) {
    const stale = checkShaders(root);
    if (stale.length) {
      console.error(`shaders:check failed: generated shader files are stale:\n${stale.map((s) => `  ${s}`).join('\n')}`);
      console.error('Run: npm run shaders:gen');
      process.exit(1);
    }
    console.log('shaders:check: generated shader files are current');
  } else {
    for (const rel of writeShaders(root)) console.log(`wrote ${rel}`);
  }
}
