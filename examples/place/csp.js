// Configure the bundled parser before it creates schemas. It has a non-JIT
// path for pages where Content Security Policy disallows code generation.
import { config } from 'zod/v4/core';
config({ jitless: true });
