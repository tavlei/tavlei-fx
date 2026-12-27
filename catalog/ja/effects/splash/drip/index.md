# Drip · Liquid splash | Tavlei FX

Drip · Liquid splash · Toon / Realistic · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/drip/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/drip

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.json)

長さ  1.25 s
フェーズ  anticipation → impact → linger → dissipation

## Realistic

poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.json)

長さ  2.97 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/water_splash_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r6_s802.png.provenance.json)

## 関連エフェクト

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/dive/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
