# Tavlei FX catalog

[Open the catalog](https://tavlei.github.io/tavlei-fx/catalog/). Each effect has a link you can share, a WebGL viewer, and a downloadable project. To play a download offline, extract the ZIP and open `Play.html`. To edit it, follow the README in the ZIP. The page shows only the styles and elements supported by that effect.

## Build locally

Use Node 22.14 or newer and run these commands from the repository root with the effect definitions, textures and meshes committed. The build pins the source links to a Git revision.

```sh
npm ci
npx playwright install chromium
npm run catalog:pages
npm run test:catalog:pages
```

The first build renders twelve WebGL frames per style and chooses a still. Later runs reuse unchanged images in `out/catalog-posters/`. The result in `out/catalog/` targets the path `/tavlei-fx/catalog/`. To preview it locally on a fixed port, run the following from the repository root.

```sh
mkdir -p out/serve/tavlei-fx
ln -sfn ../../catalog out/serve/tavlei-fx/catalog
python3 -m http.server 4173 --bind 127.0.0.1 --directory out/serve
```

Open [the local catalog](http://127.0.0.1:4173/tavlei-fx/catalog/). The test suite checks the sitemap, Markdown companions, generated TypeScript calls and browser interactions. It also opens a downloaded project with network requests blocked.

## Publishing

Publish the contents of `out/catalog/` under `catalog/` on the repository’s Pages branch. This build contains the effect definitions in the current checkout. The separate [preview gallery](https://tavlei.github.io/tavlei-fx/preview/) covers works in review. Stills show the three.js WebGL renderer and do not establish parity in other engines.

The Markdown pages, `llms.txt`, `llms-full.txt` and sitemap share the same page inventory. Unverified translations retain the indexing restrictions in the site configuration. The original `npm run site:build` command runs the standalone site generator with its own deployment defaults.
