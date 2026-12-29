# Frost path · Line / wave | Tavlei FX

Frost path · Line / wave · Toon · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/frost_path/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/frost_path

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/frost_path/events.json)

## Toon

ice

three.js

```js
fx.play('line_wave/frost_path:ice', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/frost_path", from: transform, to: target, element: "ice", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/frost_path/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/frost_path/toon.fx.json)

長さ  2 s
フェーズ  anticipation → travel → impact → linger → dissipation

### 素材の出典

- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)

## 関連エフェクト

- [line_wave/crystal_spine · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/crystal_spine/index.md)
- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/fissure/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
