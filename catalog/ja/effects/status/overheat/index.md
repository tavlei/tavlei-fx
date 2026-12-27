# Overheat · Status effect | Tavlei FX

Overheat · Status effect · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/overheat/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/overheat

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire

```js
const handle = fx.loop('status/overheat:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/overheat/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/overheat/toon.fx.json)

長さ  1.6 s
フェーズ  loop → proc

## 関連エフェクト

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)
- [status/burn · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/burn/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/dissolve/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/madness/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
