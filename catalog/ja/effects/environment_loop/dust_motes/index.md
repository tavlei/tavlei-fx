# Dust motes · Environment loop | Tavlei FX

Dust motes · Environment loop · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/dust_motes/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/dust_motes

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/dust_motes/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('environment_loop/dust_motes:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/dust_motes", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/dust_motes/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/dust_motes/toon.fx.json)

長さ  4.3 s
フェーズ  loop

### 素材の出典

- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)
- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)

## 関連エフェクト

- [environment_loop/chimney_smoke · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/chimney_smoke/index.md)
- [environment_loop/light_shafts · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/light_shafts/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
