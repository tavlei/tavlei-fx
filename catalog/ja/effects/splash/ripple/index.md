# Ripple · Liquid splash | Tavlei FX

Ripple · Liquid splash · Toon / Realistic · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/ripple/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/ripple

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, water

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/toon.fx.json)

長さ  1.32 s
フェーズ  anticipation → impact → linger → dissipation

## Realistic

water

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/realistic.fx.json)

長さ  2.2 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/ring_ripple_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ripple_r5_s702.png.provenance.json)

## 関連エフェクト

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
