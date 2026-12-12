# Vite example

Build the web package first with `npm ci` and `npm run build -w tavlei-fx` at the repository root.
In this folder run `npm install` and `npm run dev`.

- The default URL plays a procedural fireball.
- Open `?effect=blizzard` on the same page to play an ice storm with two PNG textures.
- For a nested deployment run `npm run build -- --base /demo/` and serve the contents of
  `dist/` under `/demo/`. Try `/demo/?effect=blizzard`. Keep the JS chunks in Vite's default
  `assets/` directory and serve missing assets as 404s.

The Vite config serves the two frost textures in development and emits them into the production
build. When adding an effect that uses other PNGs, add its file paths to the list in
`vite.config.ts`. Preserve the path beneath the installed package's `assets/` directory.
