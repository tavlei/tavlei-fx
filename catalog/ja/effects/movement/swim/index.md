# Swim · Movement polish | Tavlei FX

Swim · Movement polish · Toon / Realistic · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/swim/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/swim

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.json)

長さ  1 s
フェーズ  anticipation → impact → dissipation

## Realistic

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/water_splash_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r5_s702.png.provenance.json)

## 関連エフェクト

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/footstep/index.md)
- [movement/wading · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/wading/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
