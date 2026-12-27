# Rift · Portal | Tavlei FX

Rift · Portal · Toon · Arcane · Dark · Holy · Tech · Void · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/rift/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/rift

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, holy, tech, void

```js
const handle = fx.loop('portal/rift:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/rift/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/rift/toon.fx.json)

長さ  3.5 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/ground/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
