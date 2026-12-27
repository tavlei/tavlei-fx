# Wall · Line / wave | Tavlei FX

Wall · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wall/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wall

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth, fire, ice, lightning, water, wind

```js
fx.play('line_wave/wall:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wall/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wall/toon.fx.json)

長さ  2.1 s
フェーズ  anticipation → travel → impact → hold → dissipation

## 関連エフェクト

- [line_wave/burning_trail · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/burning_trail/index.md)
- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/geysers/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
