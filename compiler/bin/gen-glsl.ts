// Writes (or with --check, verifies) the generated GLSL module for the classic three.js WebGLRenderer.
//   tsx compiler/bin/gen-glsl.ts [--check] [--out <file>]
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENERATED_GLSL, emitGlsl } from '../src/emit-glsl';

const args = process.argv.slice(2);
const check = args.includes('--check');
const i = args.indexOf('--out');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outArg = i >= 0 ? args[i + 1] : undefined;
const out = outArg ? resolve(outArg) : resolve(root, GENERATED_GLSL);
const want = emitGlsl();

if (check) {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== want) {
    console.error(`shaders:check failed: ${out} is stale or missing\nRun: npm run shaders:gen`);
    process.exit(1);
  }
  console.log('shaders:check: GLSL module is current');
} else {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, want);
  console.log(`wrote ${out}`);
}
