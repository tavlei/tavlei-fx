# Dive · Liquid splash | Tavlei FX

Dive · Liquid splash · Toon · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/dive/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/dive

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

water

three.js

```js
fx.play('splash/dive:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/dive", transform.position, element: "water", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/dive/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/dive/toon.fx.json)

Длительность  1.4 s
Фазы  anticipation → impact → linger → dissipation

## Похожие эффекты

- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
