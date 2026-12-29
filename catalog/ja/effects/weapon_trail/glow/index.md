# Glow · Weapon trail / enchant | Tavlei FX

Glow · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/glow/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/glow

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/glow/events.json)

## Toon

fire, ice, lightning, physical

three.js

```js
fx.play('weapon_trail/glow:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("weapon_trail/glow", from: transform, to: target, element: "lightning", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/glow/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/glow/toon.fx.json)

長さ  0.85 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [weapon_trail/crackle · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/crackle/index.md)
- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/enchant/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/motion_blur · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/motion_blur/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
