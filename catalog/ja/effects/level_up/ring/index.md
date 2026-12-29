# Ring · Level up | Tavlei FX

Ring · Level up · Toon / Realistic · Arcane · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/ring/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/ring

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/ring/events.json)

## Toon

arcane, holy

three.js

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/ring", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → linger

## Realistic

holy

three.js

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/ring", transform.position, element: "holy", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/realistic.fx.json)

長さ  2.2 s
フェーズ  anticipation → impact → linger

### 素材の出典

- [textures/flipbooks/k6lite/ring_ellipse_r5_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ellipse_r5_s701.png.provenance.json)

## 関連エフェクト

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/pillar/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
