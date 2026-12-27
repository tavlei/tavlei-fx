# Steam jet · Cone / breath | Tavlei FX

Steam jet · Cone / breath · Toon · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/steam_jet/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/steam_jet

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

water

```js
const handle = fx.loop('cone/steam_jet:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/steam_jet/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/steam_jet/toon.fx.json)

長さ  3.1 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/breath/index.md)
- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/gust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
