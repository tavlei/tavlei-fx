# Heart · Pickup / collectible | Tavlei FX

Heart · Pickup / collectible · Toon · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/heart/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/heart

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

holy, neutral

```js
const handle = fx.loop('pickup/heart:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/heart/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/heart/toon.fx.json)

長さ  1.6 s
フェーズ  loop → proc

## 関連エフェクト

- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/chest_open/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/ammo/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
