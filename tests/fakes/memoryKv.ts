import type { KV } from "@/lib/download/store";

type Entry = { value: unknown; expiresAt: number | null };

export class MemoryKv implements KV {
  private data = new Map<string, Entry>();
  private now = 0;

  advance(ms: number) {
    this.now += ms;
  }

  private live(key: string): Entry | undefined {
    const e = this.data.get(key);
    if (e && e.expiresAt !== null && e.expiresAt <= this.now) {
      this.data.delete(key);
      return undefined;
    }
    return e;
  }

  async get<T>(key: string): Promise<T | null> {
    const e = this.live(key);
    return e ? (e.value as T) : null;
  }

  async set(key: string, value: unknown, opts?: { ex: number }) {
    this.data.set(key, {
      value,
      expiresAt: opts ? this.now + opts.ex * 1000 : null,
    });
    return "OK";
  }

  async del(key: string) {
    return this.data.delete(key) ? 1 : 0;
  }

  // Synchronous body between read and write makes incr/decr atomic, like Redis.
  private add(key: string, delta: number): number {
    const e = this.live(key);
    const next = (e ? Number(e.value) : 0) + delta;
    this.data.set(key, { value: next, expiresAt: e ? e.expiresAt : null });
    return next;
  }

  async incr(key: string) {
    return this.add(key, 1);
  }

  async decr(key: string) {
    return this.add(key, -1);
  }

  async expire(key: string, seconds: number) {
    const e = this.live(key);
    if (!e) return 0;
    e.expiresAt = this.now + seconds * 1000;
    return 1;
  }
}
