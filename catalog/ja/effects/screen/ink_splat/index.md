# Ink splat · Screen effect | Tavlei FX

Ink splat · Screen effect · Toon · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/ink_splat/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/ink_splat

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/ink_splat/events.json)

## Toon

poison, water

three.js

```js
fx.play('screen/ink_splat:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/ink_splat", transform.position, element: "poison", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [screen/poison_haze · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/poison_haze/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
