// No dependencies. Run beside the extracted models.json.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { matches } from './catalog.mjs';

const { models } = JSON.parse(readFileSync(new URL('./models.json', import.meta.url)));
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('node find.mjs [words] [--json] [--check]\nTry "Fire muzzle", "windmill" or "pickup".');
} else {
  const query = args.filter((s) => !s.startsWith('--')).join(' ');
  const results = models.filter((m) => matches(m, query));
  if (args.includes('--check')) {
    for (const model of results) {
      if (!/^Models\/tavlei-[a-z0-9-]+\.glb$/.test(model.file)) throw Error('Invalid model path');
      const data = readFileSync(new URL('./' + model.file, import.meta.url));
      if (data.length !== model.bytes || createHash('sha256').update(data).digest('hex') !== model.sha256)
        throw Error('File changed ' + model.file);
    }
    console.error('Matched file hashes', results.length);
  }
  if (args.includes('--json')) console.log(JSON.stringify(results, null, 2));
  else
    for (const m of results)
      console.log([m.file, m.clips.map((c) => c.name).join(' '), m.sockets.join(' ')].join('\t').trimEnd());
  if (!results.length) process.exitCode = 1;
}
