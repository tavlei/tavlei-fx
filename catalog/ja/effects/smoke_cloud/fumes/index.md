# Fumes · Smoke / dust cloud | Tavlei FX

Fumes · Smoke / dust cloud · Toon · Neutral · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/fumes/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/fumes

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, poison

```js
fx.play('smoke_cloud/fumes:poison', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/fumes/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/fumes/toon.fx.json)

長さ  2.6 s
フェーズ  impact → linger → dissipation

## 関連エフェクト

- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
