# Grenade launcher · Muzzle flash | Tavlei FX

Grenade launcher · Muzzle flash · Toon / Realistic · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/grenade_launcher/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/grenade_launcher

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/grenade_launcher/events.json)

## Toon

neutral, physical

three.js

```js
fx.play('muzzle/grenade_launcher:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/grenade_launcher", from: transform, to: target, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/toon.fx.json)

長さ  0.75 s
フェーズ  impact → dissipation

## Realistic

physical

three.js

```js
fx.play('muzzle/grenade_launcher:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/grenade_launcher", from: transform, to: target, element: "physical", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/realistic.fx.json)

長さ  1.6 s
フェーズ  impact → dissipation

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## 関連エフェクト

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/cannon/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/gun/index.md)
- [muzzle/minigun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/minigun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
