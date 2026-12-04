import { defineConfig } from 'vite';

// `tavlei-fx` is installed from a local folder (a symlink), so Vite would resolve its `three` from that folder and
// ship a second copy. One copy of three is required.
export default defineConfig({ resolve: { dedupe: ['three'] } });
