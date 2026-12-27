# Slow field · Zone / ground hazard | Tavlei FX

Slow field · Zone / ground hazard · Toon · Ice · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/slow_field/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/slow_field

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice, wind

```js
const handle = fx.loop('zone/slow_field:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.json)

長さ  2.8500000000000005 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/trap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
