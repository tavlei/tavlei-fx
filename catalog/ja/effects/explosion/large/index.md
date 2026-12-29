# Large · Explosion | Tavlei FX

Large · Explosion · Stylized realistic / Realistic / Toon · Fire · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/large/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/large

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/events.json)

## Stylized realistic

fire

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'stylized_realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "stylized_realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/stylized_realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/stylized_realistic.fx.json)

長さ  1.5 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/wan22/toon_fire_burst_s171.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/toon_fire_burst_s171.png.provenance.json)

## Realistic

fire

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/realistic.fx.json)

長さ  2.6 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Toon

fire, neutral, physical

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → impact → hold → linger → dissipation

## 関連エフェクト

- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/cluster/index.md)
- [explosion/delayed · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/delayed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
