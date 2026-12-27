# Ray · Beam / laser | Tavlei FX

Ray · Beam / laser · Toon / Realistic · Arcane · Dark · Fire · Holy · Lightning · Tech · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/ray/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/ray

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, dark, fire, holy, lightning, tech

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/ray/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/ray/toon.fx.json)

Длительность  1.94 s
Фазы  anticipation → release → hold → dissipation

## Realistic

fire, lightning

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/ray/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/ray/realistic.fx.json)

Длительность  3.4 s
Фазы  anticipation → release → impact → hold → dissipation → linger

## Похожие эффекты

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/cutting/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/beam/pulse/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
