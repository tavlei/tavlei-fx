# Hail · Sky strike / meteor | Tavlei FX

Hail · Sky strike / meteor · Toon · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/hail/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/hail

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/hail/events.json)

## Toon

ice

three.js

```js
fx.play('sky_strike/hail:ice', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/hail", transform.position, element: "ice", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/hail/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/hail/toon.fx.json)

長さ  2.5 s
フェーズ  telegraph → travel → impact → linger → dissipation

## 関連エフェクト

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/meteor/index.md)
- [sky_strike/barrage · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/barrage/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/arrow_rain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
