# Xp orb · Pickup / collectible | Tavlei FX

Xp orb · Pickup / collectible · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/xp_orb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/xp_orb

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/xp_orb/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('pickup/xp_orb:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/xp_orb", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/xp_orb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/xp_orb/toon.fx.json)

長さ  1.6 s
フェーズ  loop → proc

## 関連エフェクト

- [pickup/gem · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/gem/index.md)
- [pickup/mana_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/mana_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
