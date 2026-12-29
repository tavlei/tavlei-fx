# Whirlwind · Vortex / tornado | Tavlei FX

Whirlwind · Vortex / tornado · Toon / Realistic · Fire · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlwind/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlwind

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/events.json)

## Toon

fire, wind

three.js

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlwind", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/toon.fx.json)

長さ  2.8 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Realistic

fire, wind

three.js

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlwind", transform, element: "wind", style: "realistic");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/realistic.fx.json)

長さ  3.75 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_down.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_up.png.provenance.json)

## 関連エフェクト

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/tornado/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/fire_whirl/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
