# Eruption · Area burst at a point | Tavlei FX

Eruption · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/eruption/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/eruption

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

```js
fx.play('aoe/eruption:fire', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/eruption/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/eruption/toon.fx.json)

Длительность  2.1 s
Фазы  anticipation → impact → hold → linger → dissipation

## Realistic

ice

```js
fx.play('aoe/eruption:ice', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/eruption/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/eruption/realistic.fx.json)

Длительность  1.6 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/ice_shatter_s51.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ice_shatter_s51.png.provenance.json)

## Похожие эффекты

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/circle/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/firestorm/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
