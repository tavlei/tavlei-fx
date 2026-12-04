import { resolve } from 'node:path';
import { sheetFromDir } from './sheet';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: npm run sheet -- <dir with frame_00..11.png>');
  process.exit(2);
}
console.log(sheetFromDir(resolve(process.env.INIT_CWD ?? process.cwd(), dir)));
