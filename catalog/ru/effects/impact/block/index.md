# Block · Impact / hit | Tavlei FX

Block · Impact / hit · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/block/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/block

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

physical

```js
fx.play('impact/block:physical', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/block/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/block/toon.fx.json)

Длительность  0.7 s
Фазы  impact → dissipation

## Realistic

physical

```js
fx.play('impact/block:physical', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/block/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/block/realistic.fx.json)

Длительность  1.2 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## Похожие эффекты

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/bite/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
