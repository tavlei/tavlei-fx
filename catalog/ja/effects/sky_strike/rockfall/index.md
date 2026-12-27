# Rockfall · Sky strike / meteor | Tavlei FX

Rockfall · Sky strike / meteor · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/rockfall/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/rockfall

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth

```js
fx.play('sky_strike/rockfall:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/rockfall/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/rockfall/toon.fx.json)

長さ  2.6 s
フェーズ  telegraph → travel → impact → linger → dissipation

### 素材の出典

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 関連エフェクト

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/sky_strike/artillery/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
