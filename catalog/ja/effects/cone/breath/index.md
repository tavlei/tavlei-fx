# Breath · Cone / breath | Tavlei FX

Breath · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/breath/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/breath

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/breath/events.json)

## Toon

fire, ice, poison, water, wind

three.js

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/breath", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/breath/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/breath/toon.fx.json)

長さ  2.75 s
フェーズ  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

three.js

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/breath", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/breath/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/breath/realistic.fx.json)

長さ  3.4 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/flame_stream_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/flame_stream_r6_s801.png.provenance.json)

## 関連エフェクト

- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
