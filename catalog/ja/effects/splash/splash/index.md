# Splash · Liquid splash | Tavlei FX

Splash · Liquid splash · Toon / Realistic / Stylized realistic · Blood · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/splash/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splash

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

blood, poison, water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/toon.fx.json)

長さ  1.3 s
フェーズ  impact → dissipation

## Realistic

water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/realistic.fx.json)

長さ  1.8 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/water_splash_s404.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_s404.png.provenance.json)

## Stylized realistic

water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'stylized_realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/stylized_realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/stylized_realistic.fx.json)

長さ  1.5 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/toon_water_splash_s713.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_water_splash_s713.png.provenance.json)

## 関連エフェクト

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
