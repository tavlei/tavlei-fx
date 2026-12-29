# Absorb · Shield / barrier | Tavlei FX

Absorb · Shield / barrier · Toon · Arcane · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/absorb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/absorb

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/absorb/events.json)

## Toon

arcane, neutral, water

three.js

```js
fx.play('shield/absorb:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("shield/absorb", transform.position, element: "arcane", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/absorb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/absorb/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/dome/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/break/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/bubble/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
