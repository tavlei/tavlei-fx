# Caltrops · Zone / ground hazard | Tavlei FX

Caltrops · Zone / ground hazard · Toon · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/caltrops/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/caltrops

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

physical

```js
const handle = fx.loop('zone/caltrops:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/caltrops/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/caltrops/toon.fx.json)

長さ  2.7 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/sanctuary/index.md)
- [zone/slow_field · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/slow_field/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
