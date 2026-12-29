# Solar flare · Nova / shockwave ring | Tavlei FX

Solar flare · Nova / shockwave ring · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/solar_flare/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/solar_flare

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/solar_flare/events.json)

## Toon

fire

three.js

```js
fx.play('nova/solar_flare:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/solar_flare", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/solar_flare/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/solar_flare/toon.fx.json)

長さ  1.22 s
フェーズ  anticipation → impact → hold

### 素材の出典

- [textures/toon/corona.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/corona.png.provenance.json)

## 関連エフェクト

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
