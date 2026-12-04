import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { FxirSchema } from '../src/fxir';

const out = fileURLToPath(new URL('../fxir.schema.json', import.meta.url));
writeFileSync(out, JSON.stringify(z.toJSONSchema(FxirSchema), null, 2) + '\n');
console.log(`wrote ${out}`);
