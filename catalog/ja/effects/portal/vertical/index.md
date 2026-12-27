# Vertical · Portal | Tavlei FX

Vertical · Portal · Toon / Realistic · Arcane · Dark · Holy · Tech · Void · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/vertical/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/vertical

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, holy, tech, void

```js
const handle = fx.loop('portal/vertical:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/toon.fx.json)

長さ  2.8 s
フェーズ  intro → loop → outro

## Realistic

tech

```js
const handle = fx.loop('portal/vertical:tech', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/realistic.fx.json)

長さ  5.6 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/portal_swirl_s621.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_s621.png.provenance.json)

## 関連エフェクト

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/rift/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
