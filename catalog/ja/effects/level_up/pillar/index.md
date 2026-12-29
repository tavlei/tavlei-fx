# Pillar · Level up | Tavlei FX

Pillar · Level up · Toon · Arcane · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/pillar/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/pillar

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/pillar/events.json)

## Toon

arcane, holy

three.js

```js
fx.play('level_up/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/pillar", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/pillar/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/pillar/toon.fx.json)

長さ  2.4 s
フェーズ  anticipation → impact → linger

## 関連エフェクト

- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/ring/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
