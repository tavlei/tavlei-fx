# Double jump · Movement polish | Tavlei FX

Double jump · Movement polish · Toon · Arcane · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/double_jump/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/double_jump

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/events.json)

## Toon

arcane, wind

three.js

```js
fx.play('movement/double_jump:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/double_jump", transform.position, element: "arcane", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/double_jump/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/double_jump/toon.fx.json)

長さ  0.6 s
フェーズ  anticipation → release → dissipation

## 関連エフェクト

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/footstep/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/glide/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/hover/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/jump/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
