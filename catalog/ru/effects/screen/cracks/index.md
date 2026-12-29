# Cracks · Screen effect | Tavlei FX

Cracks · Screen effect · Toon · Ice · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/cracks/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/cracks

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/cracks/events.json)

## Toon

ice, physical

three.js

```js
fx.play('screen/cracks:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/cracks", transform.position, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/cracks/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/cracks/toon.fx.json)

Длительность  0.85 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/flash/index.md)
- [screen/frost_edge · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/frost_edge/index.md)
- [screen/heat_distortion · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/heat_distortion/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
