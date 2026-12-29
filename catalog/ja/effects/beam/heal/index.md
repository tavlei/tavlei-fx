# Heal · Beam / laser | Tavlei FX

Heal · Beam / laser · Toon · Nature · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/heal/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/heal

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/events.json)

## Toon

nature, water

three.js

```js
fx.play('beam/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/heal", from: transform, to: target, element: "nature", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.json)

長さ  3.28 s
フェーズ  anticipation → release → impact → hold → linger → dissipation

### 素材の出典

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 関連エフェクト

- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/drain/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/laser/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
