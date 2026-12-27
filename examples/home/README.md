# Hosted arena

Run `npm ci` at the repository root with Node.js 22.23 or later. Generate the hosted opener and its playable arena with `node scripts/arena-pages.mjs`, then run `node scripts/check-home.mjs`. The check opens a local build under a URL prefix and verifies motion preferences, playback, keyboard controls, share links and recipe copying.

Publish `out/arena-pages/` alongside the catalog, draft gallery and React demo. Those are independent builds under `catalog/`, `preview/` and `fiber/`. Use `PREVIEWS=/path/to/preview node scripts/check-home.mjs` to test the gallery thumbnails against a real build. The default test substitutes the local mark for those six external images. For layout screenshots set `VISUAL=1`.

## Media

The silent clips and stills come from the same arena as the playable scenes. To update the media, build the offline arena first. The recorder uses Playwright Chromium and FFmpeg with libx264 and libwebp.

```sh
npm run arena:offline
node scripts/record-home.mjs
node scripts/record-home-cover.mjs
```

Set `FFMPEG` to an executable path if needed. Pass one or more scene keys to the recorder to limit the capture, for example `node scripts/record-home.mjs wings void`. Rebuild the sharing card when the default poster or catalog size changes. Keep the assets in `docs/media/home/`. The offline ZIP and iframe builds do not load them.
