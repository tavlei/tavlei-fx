# Dissolve · Status effect | Tavlei FX

Dissolve · Status effect · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/dissolve/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/dissolve

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire

```js
const handle = fx.loop('status/dissolve:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/dissolve/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/dissolve/toon.fx.json)

長さ  2.3 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)
- [status/burn · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/burn/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/madness/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
