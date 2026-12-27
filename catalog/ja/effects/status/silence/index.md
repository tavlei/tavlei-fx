# Silence · Status effect | Tavlei FX

Silence · Status effect · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/silence/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/silence

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane

```js
const handle = fx.loop('status/silence:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/silence/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/silence/toon.fx.json)

長さ  2.6 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/charm/index.md)
- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/shrink/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
