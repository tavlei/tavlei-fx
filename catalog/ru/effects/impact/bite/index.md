# Bite · Impact / hit | Tavlei FX

Bite · Impact / hit · Toon / Realistic · Physical · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/bite/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/bite

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

physical, poison

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/toon.fx.json)

Длительность  0.44 s
Фазы  impact → dissipation

### Происхождение ресурсов

- [textures/toon/bite_drop.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_drop.png.provenance.json)
- [textures/toon/bite_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_burst.png.provenance.json)
- [textures/toon/bite_jaw.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_jaw.png.provenance.json)

## Realistic

physical, poison

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/bite/realistic.fx.json)

Длительность  2 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## Похожие эффекты

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/backstab/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/block/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
