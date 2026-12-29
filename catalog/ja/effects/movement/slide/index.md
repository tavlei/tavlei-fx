# Slide · Movement polish | Tavlei FX

Slide · Movement polish · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/slide/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/slide

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/slide/events.json)

## Toon

earth

three.js

```js
fx.play('movement/slide:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/slide", transform.position, element: "earth", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/slide/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/slide/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/footstep/index.md)
- [movement/land · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/land/index.md)
- [movement/skid · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/skid/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
