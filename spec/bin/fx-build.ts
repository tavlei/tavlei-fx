import { resolve } from 'node:path';
import { buildAll, checkAll } from '../src/build';

const args = process.argv.slice(2);
const check = args[0] === '--check';
const dir = resolve(check ? (args[1] ?? 'effects') : (args[0] ?? 'effects'));

if (check) {
  const stale = checkAll(dir);
  if (stale.length) {
    console.error(`fx:check failed:\n${stale.map((s) => `  ${s}`).join('\n')}`);
    process.exit(1);
  }
  console.log('fx:check: effects and published files are current');
} else {
  const { written, errors } = buildAll(dir);
  for (const w of written) console.log(`wrote ${w}`);
  if (errors.length) {
    console.error(`fx:build failed:\n${errors.map((e) => `  ${e}`).join('\n')}`);
    process.exit(1);
  }
}
