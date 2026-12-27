# Thrust · Slash / melee swing | Tavlei FX

Thrust · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/thrust/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/thrust

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

dark, fire, holy, ice, lightning, neutral, physical

```js
fx.play('slash/thrust:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/thrust/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/thrust/toon.fx.json)

長さ  0.85 s
フェーズ  anticipation → impact → dissipation

## Realistic

lightning, physical

```js
fx.play('slash/thrust:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/thrust/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/thrust/realistic.fx.json)

長さ  1.2 s
フェーズ  anticipation → impact → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/electric_arc_s562.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_s562.png.provenance.json)

## 関連エフェクト

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
