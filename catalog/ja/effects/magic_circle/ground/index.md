# Ground · Magic circle / rune | Tavlei FX

Ground · Magic circle / rune · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ground/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/ground

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ground/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('magic_circle/ground:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/ground", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ground/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ground/toon.fx.json)

長さ  2.35 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/sigil/index.md)
- [magic_circle/summon · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/summon/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/vertical/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
