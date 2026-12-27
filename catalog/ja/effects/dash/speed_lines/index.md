# Speed lines · Dash / blink trail | Tavlei FX

Speed lines · Dash / blink trail · Toon · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/speed_lines/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/speed_lines

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

wind

```js
fx.play('dash/speed_lines:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/air_dash/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/leap/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
