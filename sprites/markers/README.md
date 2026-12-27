# Tavlei FX · 24 animated RPG markers

[Browse the markers](https://tavlei.github.io/tavlei-fx/sprites/markers/) or [download the ZIP](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-24-Markers.zip). Extract the folder, then open `index.html` in a browser. No network connection is needed.

## Put a marker on a web page

Keep `markers.css` beside the folder of the icon you want to show. For the example below, copy `blacksmith/effect.png` along with the stylesheet. The other icon folders are optional. The gallery's **Copy HTML** button generates the span for each marker.

```html
<link rel="stylesheet" href="./markers.css">
<span class="tavlei-marker tavlei-blacksmith" role="img" aria-label="Blacksmith"></span>
```

Set the width in your own stylesheet. The height follows automatically. For decorative icons next to a text label, use `aria-hidden="true"` in place of the role and label. The CSS respects the user's reduced motion preference.

## Bring an icon into a game

The PNG is a transparent 768 × 768 texture. Read 16 frames of 192 × 192 pixels from left to right, starting at the top. Keep the accompanying JSON next to the PNG. Use `animations.effect` for the order and each frame's `duration` in milliseconds. The loop excludes the 3D entrance and exit. The time for one cycle and the source links are in `index.json`.

Each icon comes from a procedural atlas in the Tavlei FX Signposts review batch. Its 3D scene is still in review. The generator credits its output as CC0. The example and CSS use the repository's MIT license.

## Rebuild

From a checkout with dependencies installed and the Signposts batch in the review player, run `node scripts/build-markers.mjs out/preview` and `node scripts/check-markers.mjs`.
