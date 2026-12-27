# Wave · Slash / melee swing | Tavlei FX

Wave · Slash / melee swing · Toon / Realistic · Physical · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/wave/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/wave

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

physical, wind

```js
fx.play('slash/wave:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/wave/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/wave/toon.fx.json)

長さ  0.85 s
フェーズ  anticipation → impact → dissipation

## Realistic

physical, wind

```js
fx.play('slash/wave:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/wave/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/wave/realistic.fx.json)

長さ  1.5 s
フェーズ  anticipation → travel → impact → dissipation

### 素材の出典

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/leaf_torn.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_torn.png.provenance.json)

## 関連エフェクト

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
