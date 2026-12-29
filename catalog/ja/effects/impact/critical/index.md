# Critical · Impact / hit | Tavlei FX

Critical · Impact / hit · Toon / Realistic · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/critical/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/critical

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/critical/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.json)

長さ  0.6 s
フェーズ  impact → dissipation

## Realistic

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.json)

長さ  1.5 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)

## 関連エフェクト

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/blunt/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/flash/index.md)
- [impact/resist · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/resist/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
