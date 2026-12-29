# Bite · Impact / hit | Tavlei FX

Bite · Impact / hit · Toon / Realistic · Physical · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/bite/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/bite

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/bite/events.json)

## Toon

physical, poison

three.js

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/bite", transform.position, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/toon.fx.json)

長さ  0.44 s
フェーズ  impact → dissipation

### 素材の出典

- [textures/toon/bite_drop.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_drop.png.provenance.json)
- [textures/toon/bite_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_burst.png.provenance.json)
- [textures/toon/bite_jaw.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_jaw.png.provenance.json)

## Realistic

physical, poison

three.js

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/bite", transform.position, element: "physical", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/realistic.fx.json)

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
