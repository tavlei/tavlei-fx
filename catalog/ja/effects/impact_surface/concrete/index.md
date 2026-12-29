# Concrete · Surface impact | Tavlei FX

Concrete · Surface impact · Toon · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/concrete/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/concrete

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/concrete/events.json)

## Toon

neutral, physical

three.js

```js
fx.play('impact_surface/concrete:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/concrete", transform.position, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/concrete/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/concrete/toon.fx.json)

長さ  1.2 s
フェーズ  impact → linger → dissipation

### 素材の出典

- [textures/toon/crack_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_lip.png.provenance.json)
- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## 関連エフェクト

- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/bullet/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/flesh/index.md)
- [impact_surface/footstep · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/footstep/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
