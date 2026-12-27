# Bite · Impact / hit | Tavlei FX

Bite · Impact / hit · Toon / Realistic · Physical · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/bite/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/bite

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

physical, poison

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/toon.fx.json)

長さ  0.44 s
フェーズ  impact → dissipation

### 素材の出典

- [textures/toon/bite_drop.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_drop.png.provenance.json)
- [textures/toon/bite_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_burst.png.provenance.json)
- [textures/toon/bite_jaw.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_jaw.png.provenance.json)

## Realistic

physical, poison

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/realistic.fx.json)

長さ  2 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## 関連エフェクト

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/backstab/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/block/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
