# Vertical · Portal | Tavlei FX

Vertical · Portal · Toon / Realistic · Arcane · Dark · Holy · Tech · Void · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/vertical/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/vertical

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, dark, holy, tech, void

```js
const handle = fx.loop('portal/vertical:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/toon.fx.json)

Длительность  2.8 s
Фазы  intro → loop → outro

## Realistic

tech

```js
const handle = fx.loop('portal/vertical:tech', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/vertical/realistic.fx.json)

Длительность  5.6 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/portal_swirl_s621.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_s621.png.provenance.json)

## Похожие эффекты

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/rift/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
