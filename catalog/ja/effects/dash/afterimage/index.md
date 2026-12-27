# Afterimage · Dash / blink trail | Tavlei FX

Afterimage · Dash / blink trail · Toon · Arcane · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/afterimage/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/afterimage

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, neutral

```js
fx.play('dash/afterimage:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/afterimage/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/afterimage/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/air_dash/index.md)
- [dash/charge · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/charge/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/leap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
