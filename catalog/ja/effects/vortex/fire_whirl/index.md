# Fire whirl · Vortex / tornado | Tavlei FX

Fire whirl · Vortex / tornado · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/fire_whirl/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/fire_whirl

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('vortex/fire_whirl:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/fire_whirl", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.json)

長さ  1.72 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/toon/braid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/braid.png.provenance.json)

## 関連エフェクト

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/tornado/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlpool/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
