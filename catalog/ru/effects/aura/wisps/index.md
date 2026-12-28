# Wisps · Aura | Tavlei FX

Wisps · Aura · Toon · Dark · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/wisps/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/wisps

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

dark, neutral

three.js

```js
const handle = fx.loop('aura/wisps:dark', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/wisps", transform, element: "dark", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wisps/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wisps/toon.fx.json)

Длительность  2 s
Фазы  loop

## Похожие эффекты

- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/flame/index.md)
- [aura/power · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/power/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
