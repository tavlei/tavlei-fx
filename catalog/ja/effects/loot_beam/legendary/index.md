# Legendary · Loot beam (rarity) | Tavlei FX

Legendary · Loot beam (rarity) · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/legendary/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  loot_beam/legendary

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/legendary/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('loot_beam/legendary:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("loot_beam/legendary", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.json)

長さ  2.8 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [loot_beam/common · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/common/index.md)
- [loot_beam/epic · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/epic/index.md)
- [loot_beam/rare · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/rare/index.md)
- [loot_beam/uncommon · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/uncommon/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
