# Laser · Beam / laser | Tavlei FX

Laser · Beam / laser · Toon / Realistic · Fire · Tech · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/laser/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/laser

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, tech

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.json)

長さ  1.62 s
フェーズ  anticipation → release → hold → dissipation

## Realistic

fire

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.json)

長さ  3.4 s
フェーズ  anticipation → release → hold → dissipation → linger

## 関連エフェクト

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pulse/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
