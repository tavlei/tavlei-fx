import { execFileSync } from 'node:child_process';

// One Chromium instance at a time so software rendering stays responsive.
// check-links uses a Vite server and requires the built web package.
const checks = [
  'offline', 'agent', 'single', 'unavailable', 'shortcuts', 'motion',
  'camera-keys', 'orbit', 'pinch', 'idle', 'context', 'fallback',
];
for (const name of checks) {
  const script = 'examples/showcase/check-' + name + '.mjs';
  console.log('Running ' + script);
  execFileSync(process.execPath, [script], { stdio: 'inherit' });
}
console.log('Passed ' + checks.length + ' offline arena checks.');
