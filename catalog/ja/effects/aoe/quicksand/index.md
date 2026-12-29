# Quicksand · Area burst at a point | Tavlei FX

Quicksand · Area burst at a point · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/quicksand/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/quicksand

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/quicksand/events.json)

## Toon

earth

three.js

```js
fx.play('aoe/quicksand:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/quicksand", transform.position, element: "earth", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.json)

長さ  2.3 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)

## 関連エフェクト

- [aoe/blizzard · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/blizzard/index.md)
- [aoe/acid_rain · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/acid_rain/index.md)
- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/bramble/index.md)
- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/cage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
