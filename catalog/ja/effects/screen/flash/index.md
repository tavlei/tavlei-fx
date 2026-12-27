# Flash · Screen effect | Tavlei FX

Flash · Screen effect · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/flash

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
fx.play('screen/flash:neutral', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/flash/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/flash/toon.fx.json)

長さ  0.66 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/speed_lines/index.md)
- [screen/transition · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/transition/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
