# Pillar · Beam / laser | Tavlei FX

Pillar · Beam / laser · Toon / Realistic · Fire · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pillar/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pillar

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/events.json)

## Toon

holy, neutral

three.js

```js
fx.play('beam/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## Realistic

fire

three.js

```js
fx.play('beam/pillar:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.json)

長さ  4.4 s
フェーズ  anticipation → release → hold → dissipation → linger

## 関連エフェクト

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/drain/index.md)
- [beam/heal · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
