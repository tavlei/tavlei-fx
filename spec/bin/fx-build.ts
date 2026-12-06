import { resolve } from 'node:path';
import { buildAll, checkAll } from '../src/build';
import { publishWebAssets } from '../src/publish';

// fx-build [effects]            build effects, publish everything
// fx-build --check [effects]    fail when generated files are stale
// fx-build --assets [effects]   only copy the web package's assets (runtimes/web/assets, gitignored build output)
const args = process.argv.slice(2);
const mode = args[0] === '--check' || args[0] === '--assets' ? args[0] : 'build';
const dir = resolve(mode === 'build' ? (args[0] ?? 'effects') : (args[1] ?? 'effects'));

if (mode === '--check') {
  const stale = checkAll(dir);
  if (stale.length) {
    console.error(`fx:check failed:\n${stale.map((s) => `  ${s}`).join('\n')}`);
    process.exit(1);
  }
  console.log('fx:check: effects and published files are current');
} else if (mode === '--assets') {
  const { written } = publishWebAssets(dir);
  console.log(`fx:assets: ${written.length} files in runtimes/web/assets`);
} else {
  const { written, errors } = buildAll(dir);
  for (const w of written) console.log(`wrote ${w}`);
  if (errors.length) {
    console.error(`fx:build failed:\n${errors.map((e) => `  ${e}`).join('\n')}`);
    process.exit(1);
  }
}
