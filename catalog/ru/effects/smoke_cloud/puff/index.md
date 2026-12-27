# Puff · Smoke / dust cloud | Tavlei FX

Puff · Smoke / dust cloud · Toon / Realistic · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/puff/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/puff

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral

```js
fx.play('smoke_cloud/puff:neutral', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/puff/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/puff/toon.fx.json)

Длительность  1.8 s
Фазы  impact → linger → dissipation

## Realistic

neutral

```js
fx.play('smoke_cloud/puff:neutral', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/puff/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/puff/realistic.fx.json)

Длительность  1.8 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)

## Похожие эффекты

- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/exhaust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/exhaust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
