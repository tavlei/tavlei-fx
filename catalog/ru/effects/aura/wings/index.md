# Wings · Aura | Tavlei FX

Wings · Aura · Realistic / Toon · Fire · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/wings/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/wings

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Realistic

fire

```js
const handle = fx.loop('aura/wings:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/realistic.fx.json)

Длительность  4.6 s
Фазы  intro → loop

### Происхождение ресурсов

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Toon

fire, holy, neutral

```js
const handle = fx.loop('aura/wings:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/toon.fx.json)

Длительность  2.4 s
Фазы  loop

## Похожие эффекты

- [aura/runes · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/runes/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
