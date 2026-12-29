# Bullet · Surface impact | Tavlei FX

Bullet · Surface impact · Toon / Realistic · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/bullet/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/bullet

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/bullet/events.json)

## Toon

physical

three.js

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/bullet", transform.position, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/toon.fx.json)

長さ  0.9 s
フェーズ  impact → linger → dissipation

## Realistic

physical

three.js

```js
fx.play('impact_surface/bullet:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/bullet", transform.position, element: "physical", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/bullet/realistic.fx.json)

長さ  1.5 s
フェーズ  impact → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## 関連エフェクト

- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/concrete/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/flesh/index.md)
- [impact_surface/footstep · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/footstep/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
