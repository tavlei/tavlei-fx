# Blind · Status effect | Tavlei FX

Blind · Status effect · Toon · Dark · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/blind/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/blind

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

dark

three.js

```js
const handle = fx.status(target, 'status/blind:dark', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/blind", seconds: 3f, element: "dark", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/blind/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/blind/toon.fx.json)

Длительность  2.25 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/curse · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/curse/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/doom/index.md)
- [status/fear · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/fear/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
