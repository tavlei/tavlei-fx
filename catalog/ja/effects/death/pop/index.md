# Pop · Death / disintegrate | Tavlei FX

Pop · Death / disintegrate · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/pop/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/pop

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/pop/events.json)

## Toon

neutral

three.js

```js
fx.play('death/pop:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/pop", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/pop/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/pop/toon.fx.json)

長さ  0.8 s
フェーズ  impact → linger → dissipation

## 関連エフェクト

- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/crumble/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/dissolve_out/index.md)
- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/burn_away/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
