# Wave · Line / wave | Tavlei FX

Wave · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wave/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wave

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth, fire, ice, lightning, water, wind

```js
fx.play('line_wave/wave:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wave/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wave/toon.fx.json)

長さ  1.9 s
フェーズ  anticipation → travel → impact → linger → dissipation

## 関連エフェクト

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/geysers/index.md)
- [line_wave/tidal · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/tidal/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
