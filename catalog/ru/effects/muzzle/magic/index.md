# Magic · Muzzle flash | Tavlei FX

Magic · Muzzle flash · Toon / Realistic · Arcane · Fire · Ice · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/magic/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/magic

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, fire, ice, lightning, neutral

```js
fx.play('muzzle/magic:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/magic/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/magic/toon.fx.json)

Длительность  0.5 s
Фазы  impact → dissipation

## Realistic

lightning

```js
fx.play('muzzle/magic:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/magic/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/magic/realistic.fx.json)

Длительность  0.7 s
Фазы  impact → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/electric_arc_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s702.png.provenance.json)

## Похожие эффекты

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/gun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
