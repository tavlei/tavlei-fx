// Exit 0 when node_modules is shared through links that point outside this checkout (agent worktrees).
// npm ci / npm install there would delete or rewrite the other checkout's packages, so callers skip them.
const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(process.cwd());
const inside = (p) => p === root || p.startsWith(root + path.sep);
function linkedOut(dir, depth) {
  let st;
  try { st = fs.lstatSync(dir); } catch { return false; }
  if (st.isSymbolicLink()) {
    try { return !inside(fs.realpathSync(dir)); } catch { return true; }
  }
  if (!st.isDirectory() || depth === 0) return false;
  for (const name of fs.readdirSync(dir)) {
    if (linkedOut(path.join(dir, name), depth - 1)) return true;
  }
  return false;
}
process.exit(linkedOut(path.join(root, 'node_modules'), 2) ? 0 : 1);
