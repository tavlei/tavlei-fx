# Shockwave · Nova / shockwave ring | Tavlei FX

Shockwave · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/shockwave/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/shockwave

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning

three.js

```js
fx.play('nova/shockwave:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.json)

長さ  1.3 s
フェーズ  anticipation → impact → hold → dissipation

## Realistic

lightning

three.js

```js
fx.play('nova/shockwave:lightning', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "lightning", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/electric_arc_a_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s704.png.provenance.json)

## 関連エフェクト

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/ring/index.md)
- [nova/solar_flare · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/solar_flare/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
