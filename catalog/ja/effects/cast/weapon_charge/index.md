# Weapon charge · Cast / charge-up | Tavlei FX

Weapon charge · Cast / charge-up · Toon · Fire · Lightning · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/weapon_charge/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/weapon_charge

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/weapon_charge/events.json)

## Toon

fire, lightning, neutral, physical

three.js

```js
fx.play('cast/weapon_charge:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("cast/weapon_charge", transform.position, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/weapon_charge/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/weapon_charge/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → release → dissipation

## 関連エフェクト

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/charge/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/hand_flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
