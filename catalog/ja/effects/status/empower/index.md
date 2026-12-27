# Empower · Status effect | Tavlei FX

Empower · Status effect · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/empower/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/empower

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
const handle = fx.loop('status/empower:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/empower/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/empower/toon.fx.json)

長さ  2 s
フェーズ  loop → proc

## 関連エフェクト

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/focus/index.md)
- [status/invisible · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/invisible/index.md)
- [status/marked · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/marked/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
