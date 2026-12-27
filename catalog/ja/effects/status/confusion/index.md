# Confusion · Status effect | Tavlei FX

Confusion · Status effect · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/confusion/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/confusion

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane

```js
const handle = fx.loop('status/confusion:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/confusion/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/confusion/toon.fx.json)

長さ  2.5 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/charm/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/shrink/index.md)
- [status/silence · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/silence/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
