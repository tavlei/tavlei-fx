# Laser · Beam / laser | Tavlei FX

Laser · Beam / laser · Toon / Realistic · Fire · Tech · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/laser/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/laser

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, tech

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.json)

Длительность  1.62 s
Фазы  anticipation → release → hold → dissipation

## Realistic

fire

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.json)

Длительность  3.4 s
Фазы  anticipation → release → hold → dissipation → linger

## Похожие эффекты

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pulse/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
