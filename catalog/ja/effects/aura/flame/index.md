# Flame · Aura | Tavlei FX

Flame · Aura · Toon · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/flame/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/flame

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/flame/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, nature

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('aura/flame:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/flame", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/flame/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/flame/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/wings/index.md)
- [aura/runes · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/runes/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/buff/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
