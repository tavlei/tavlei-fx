# Splatter · Liquid splash | Tavlei FX

Splatter · Liquid splash · Toon / Realistic · Blood · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/splatter/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splatter

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splatter/events.json)

## Toon

blood, neutral, poison

three.js

```js
fx.play('splash/splatter:blood', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "blood", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → linger → dissipation

## Realistic

poison

three.js

```js
fx.play('splash/splatter:poison', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "poison", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.json)

長さ  2.6 s
フェーズ  anticipation → impact → linger → dissipation

## 関連エフェクト

- [splash/splash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/splash/index.md)
- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/splash/foam_crash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
