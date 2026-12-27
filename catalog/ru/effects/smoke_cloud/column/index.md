# Column · Smoke / dust cloud | Tavlei FX

Column · Smoke / dust cloud · Toon / Realistic · Fire · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/column/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/column

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, neutral

```js
fx.play('smoke_cloud/column:fire', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/toon.fx.json)

Длительность  2.6 s
Фазы  release → hold → dissipation

## Realistic

neutral

```js
fx.play('smoke_cloud/column:neutral', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/realistic.fx.json)

Длительность  3 s
Фазы  release → hold → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/smoke_column_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_column_r5_s704.png.provenance.json)

## Похожие эффекты

- [smoke_cloud/ring · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/ring/index.md)
- [smoke_cloud/signal · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/signal/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/dust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
