# Corrode · Status effect | Tavlei FX

Corrode · Status effect · Toon · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/corrode/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/corrode

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

poison

```js
const handle = fx.loop('status/corrode:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.json)

長さ  2.0500000000000003 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
