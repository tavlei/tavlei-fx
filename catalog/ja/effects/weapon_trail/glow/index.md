# Glow · Weapon trail / enchant | Tavlei FX

Glow · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/glow/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/glow

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice, lightning, physical

```js
fx.play('weapon_trail/glow:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/glow/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/glow/toon.fx.json)

長さ  0.85 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [weapon_trail/crackle · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/crackle/index.md)
- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/enchant/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/motion_blur · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/motion_blur/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
