# Web · Zone / ground hazard | Tavlei FX

Web · Zone / ground hazard · Toon · Nature · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/web/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/web

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature, poison

```js
const handle = fx.loop('zone/web:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/web/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/web/toon.fx.json)

長さ  3.25 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/sanctuary/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/surface/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
