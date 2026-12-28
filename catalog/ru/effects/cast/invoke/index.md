# Invoke · Cast / charge-up | Tavlei FX

Invoke · Cast / charge-up · Toon · Lightning · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/invoke/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/invoke

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

lightning, nature

three.js

```js
const handle = fx.loop('cast/invoke:lightning', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/invoke", transform, element: "lightning", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/invoke/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/invoke/toon.fx.json)

Длительность  2.7 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/bolt_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_out.png.provenance.json)
- [textures/toon/bolt_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_body.png.provenance.json)
- [textures/toon/bolt_a_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_core.png.provenance.json)
- [textures/toon/bolt_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_out.png.provenance.json)
- [textures/toon/bolt_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_body.png.provenance.json)
- [textures/toon/bolt_b_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_core.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
