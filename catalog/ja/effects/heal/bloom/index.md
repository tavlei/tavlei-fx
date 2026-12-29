# Bloom · Heal | Tavlei FX

Bloom · Heal · Toon · Holy · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/bloom/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/bloom

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/bloom/events.json)

## Toon

holy, nature

three.js

```js
fx.play('heal/bloom:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/bloom", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/bloom/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/bloom/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/burst/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/ring/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
