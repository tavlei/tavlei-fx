# Concrete · Surface impact | Tavlei FX

Concrete · Surface impact · Toon · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/concrete/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/concrete

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral, physical

```js
fx.play('impact_surface/concrete:physical', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/concrete/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/concrete/toon.fx.json)

Длительность  1.2 s
Фазы  impact → linger → dissipation

### Происхождение ресурсов

- [textures/toon/crack_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_lip.png.provenance.json)
- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## Похожие эффекты

- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/bullet/index.md)
- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/dirt/index.md)
- [impact_surface/flesh · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/flesh/index.md)
- [impact_surface/footstep · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact_surface/footstep/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
