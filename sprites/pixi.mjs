// Pass a URL that your game can serve alongside effect.png.
import { AnimatedSprite, Assets } from 'pixi.js';

export async function createEffect(url) {
  // Different exports share frame names such as fx_000.
  const sheet = await Assets.load({ src: url, data: { cachePrefix: url + '#' } });
  const frames = sheet.data.animations.effect.map(name => ({
    texture: sheet.textures[name],
    time: sheet.data.frames[name].duration
  }));
  const sprite = new AnimatedSprite(frames);
  sprite.anchor.set(0.5);
  return sprite;
}
