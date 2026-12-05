import { validateFxir } from '@tavlei-fx/spec';
import type { CheckResult } from '../records';

/** `validate` on the .fx.json; the errors verbatim. */
export function checkSchema(fxJson: unknown): CheckResult {
  const r = validateFxir(fxJson);
  return r.ok
    ? { name: 'schema', status: 'pass', detail: 'valid FXIR' }
    : { name: 'schema', status: 'fail', detail: r.errors.join('; ') };
}
