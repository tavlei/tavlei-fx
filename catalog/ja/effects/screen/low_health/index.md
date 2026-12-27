# Low health · Screen effect | Tavlei FX

Low health · Screen effect · Toon · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/low_health/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/low_health

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, neutral

```js
const handle = fx.loop('screen/low_health:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/low_health/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/low_health/toon.fx.json)

長さ  2.6 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [screen/heat_distortion · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/heat_distortion/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
