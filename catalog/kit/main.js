import effect from './effect.json';
import { mount, report } from './scene.js';

mount(effect).catch(report);
