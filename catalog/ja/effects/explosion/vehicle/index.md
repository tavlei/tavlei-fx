# Vehicle · Explosion | Tavlei FX

Vehicle · Explosion · Toon / Realistic · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/vehicle/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/vehicle

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/vehicle/events.json)

## Toon

fire

three.js

```js
fx.play('explosion/vehicle:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/vehicle", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/vehicle/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/vehicle/toon.fx.json)

長さ  2.4 s
フェーズ  anticipation → impact → hold → linger → dissipation

## Realistic

fire

three.js

```js
fx.play('explosion/vehicle:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/vehicle", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/vehicle/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/vehicle/realistic.fx.json)

長さ  4.8 s
フェーズ  anticipation → impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 関連エフェクト

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
