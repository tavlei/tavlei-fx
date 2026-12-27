# Embed a three.js effect

Open an effect in the [catalog](https://tavlei.github.io/tavlei-fx/catalog/), choose a style and element, then select **Copy embed**. The resulting iframe runs on GitHub Pages. Paste it into a page that allows frames from `https://tavlei.github.io`. No installation, account or access to the parent page is needed.

[View this ice orb](https://tavlei.github.io/tavlei-fx/embed/?fx=projectile%2Forb%2Ftoon&element=ice)

```html
<iframe
  title="Tavlei FX · Orb"
  src="https://tavlei.github.io/tavlei-fx/embed/?fx=projectile%2Forb%2Ftoon&amp;element=ice"
  width="480" height="360" style="border:0;max-width:100%"
  loading="lazy" referrerpolicy="no-referrer">
</iframe>
```

| Query parameter | Meaning |
| --- | --- |
| `fx` | Required effect ID and style, for example `projectile/orb/toon` |
| `element` | An available palette for that style. Omit it for the default |
| `stage` | Optional 3D setting. Use `harbor`, `mage` or [`duel`](https://tavlei.github.io/tavlei-fx/embed/?fx=projectile%2Forb%2Ftoon&element=ice&stage=duel). The setting fills the background during playback |
| `light=1` | Use a pale stage |
| `transparent=1` | Composite the WebGL scene over the parent background |
| `paused=1` | Start with the poster. Load the scene after a click |
| `lang` | Set the controls to `en`, `ru`, `zh` or `ja` |
| `review=1` | Use a [draft study](https://tavlei.github.io/tavlei-fx/preview/). These links can change during review |

Motion reduction and data saving also start with a static poster in the default palette. Playback uses WebGL 2 and the selected palette. Drag to orbit, press Home or double-click to reset the camera, and use Space on the scene to play or pause. On compound effects, **Hit** triggers the secondary animation. The Tavlei FX link opens the selected effect and its downloads.

The hosted player needs a network connection. For offline use, download a ZIP from the catalog and open `Play.html` after extraction.

## Run the checks

With Node.js 22.23 or later and the dependencies installed, build the [catalog](../../site) into `out/catalog/`. Optionally build the review gallery into `out/preview/` to cover the mesh and compound examples. At the repository root run

```sh
node scripts/build-embed.mjs
node scripts/check-embed.mjs
```

Host the generated `out/embed/` folder alongside `catalog/` and `preview/` under the same URL prefix. Keep the license notices. The test loads a copy of the actual iframe from a second origin in a local Playwright route.
