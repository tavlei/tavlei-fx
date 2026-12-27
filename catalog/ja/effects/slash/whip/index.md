# Whip · Slash / melee swing | Tavlei FX

Whip · Slash / melee swing · Toon / Realistic · Fire · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/whip/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/whip

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, physical

```js
fx.play('slash/whip:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/toon.fx.json)

長さ  0.9 s
フェーズ  anticipation → impact → dissipation

## Realistic

fire, physical

```js
fx.play('slash/whip:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/realistic.fx.json)

長さ  1.3 s
フェーズ  anticipation → impact → dissipation

### 素材の出典

- [textures/procedural/whip_both.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_both.png.provenance.json)
- [textures/procedural/whip_handle.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_handle.png.provenance.json)
- [textures/procedural/whip_tip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_tip.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## 関連エフェクト

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/arc/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
