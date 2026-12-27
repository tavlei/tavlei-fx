# Mirror · Portal | Tavlei FX

Mirror · Portal · Toon · Ice · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/mirror/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/mirror

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice, water

```js
const handle = fx.loop('portal/mirror:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/mirror/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/mirror/toon.fx.json)

長さ  3.6 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/vertical/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
