// Idle-instance pool, one list per key (`id/style/element`). It only ever holds finished instances, so it can never
// take one whose `hit` has not fired (Decision 8); past the cap a new instance is allocated and a returned one is
// disposed by the caller.

/** Idle instances kept per key. **Guess** (the owner did not set it). */
export const POOL_RETAIN = 8;

export class Pool<T> {
  private idle = new Map<string, T[]>();

  constructor(readonly cap: number = POOL_RETAIN) {}

  /** An idle instance of `key`, or undefined (the caller allocates). */
  take(key: string): T | undefined {
    return this.idle.get(key)?.pop();
  }

  /** Keeps `item` for reuse. Returns it back when the key is full, so the caller can dispose it. */
  put(key: string, item: T): T | undefined {
    const list = this.idle.get(key) ?? [];
    if (list.length >= this.cap) return item;
    list.push(item);
    this.idle.set(key, list);
    return undefined;
  }

  /** Idle instances of `key`, or of all keys. */
  retained(key?: string): number {
    if (key !== undefined) return this.idle.get(key)?.length ?? 0;
    let n = 0;
    for (const l of this.idle.values()) n += l.length;
    return n;
  }

  /** Empties the pool and returns what it held. */
  drain(): T[] {
    const all = [...this.idle.values()].flat();
    this.idle.clear();
    return all;
  }
}
