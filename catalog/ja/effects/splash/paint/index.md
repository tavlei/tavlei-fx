# Paint · Liquid splash | Tavlei FX

Paint · Liquid splash · Toon · Neutral · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/paint/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/paint

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, water

```js
fx.play('splash/paint:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/paint/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/paint/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → linger → dissipation

## 関連エフェクト

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/foam_crash/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
