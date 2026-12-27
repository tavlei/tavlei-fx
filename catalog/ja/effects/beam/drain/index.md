# Drain · Beam / laser | Tavlei FX

Drain · Beam / laser · Toon · Dark · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/drain/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/drain

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

dark, poison

```js
fx.play('beam/drain:dark', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/drain/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/drain/toon.fx.json)

長さ  2.95 s
フェーズ  anticipation → release → impact → hold → linger → dissipation

## 関連エフェクト

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/index.md)
- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/heal · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
