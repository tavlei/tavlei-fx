# Shrapnel · Explosion | Tavlei FX

Shrapnel · Explosion · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/shrapnel/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/shrapnel

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

physical

```js
fx.play('explosion/shrapnel:physical', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/toon.fx.json)

Длительность  1.5 s
Фазы  anticipation → impact → hold → linger → dissipation

## Realistic

physical

```js
fx.play('explosion/shrapnel:physical', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/realistic.fx.json)

Длительность  3.8 s
Фазы  anticipation → impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Похожие эффекты

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/airburst/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/cluster/index.md)
- [explosion/nuke · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/nuke/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
