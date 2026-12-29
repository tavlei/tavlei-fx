# Totem · Summon | Tavlei FX

Totem · Summon · Toon · Arcane · Dark · Holy · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/totem/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/totem

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/totem/events.json)

## Toon

arcane, dark, holy, nature

three.js

```js
fx.play('summon/totem:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/totem", transform.position, element: "arcane", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/totem/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/totem/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/rise/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
