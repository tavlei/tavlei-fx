# Runes · Aura | Tavlei FX

Runes · Aura · Toon / Realistic · Fire · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/runes/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/runes

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice

```js
const handle = fx.loop('aura/runes:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/toon.fx.json)

長さ  2.8833333333333333 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/toon/rune_orbit_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_out.png.provenance.json)
- [textures/toon/rune_orbit_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_body.png.provenance.json)
- [textures/toon/rune_orbit_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_core.png.provenance.json)

## Realistic

fire, ice

```js
const handle = fx.loop('aura/runes:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/realistic.fx.json)

長さ  4.8 s
フェーズ  loop

### 素材の出典

- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/toon/rune_thurs_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_core.png.provenance.json)

## 関連エフェクト

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/wings/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
