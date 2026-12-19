import { randomInt } from "node:crypto";

// Subset of @upstash/redis `Redis` that this module needs.
export interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex: number }): Promise<unknown>;
  del(key: string): Promise<unknown>;
  incr(key: string): Promise<number>;
  decr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}

const CODE_TTL = 600;
const MAX_TRIES = 5;
const RATE_WINDOW = 3600;
const EMAIL_LIMIT = 3;
const IP_LIMIT = 10;
const VERIFY_IP_LIMIT = 20;
const DL_TTL = 86400;
const DL_COUNT = 3;

export const normEmail = (e: string) => e.trim().toLowerCase();

async function hit(kv: KV, key: string, limit: number): Promise<boolean> {
  const n = await kv.incr(key);
  if (n === 1) await kv.expire(key, RATE_WINDOW);
  return n <= limit;
}

export async function allowRequest(kv: KV, email: string, ip: string): Promise<boolean> {
  const emailOk = await hit(kv, `rl:email:${normEmail(email)}`, EMAIL_LIMIT);
  const ipOk = await hit(kv, `rl:ip:${ip}`, IP_LIMIT);
  return emailOk && ipOk;
}

export async function allowVerify(kv: KV, ip: string): Promise<boolean> {
  return hit(kv, `rl:verify:ip:${ip}`, VERIFY_IP_LIMIT);
}

export async function issueCode(kv: KV, pid: string, email: string, name: string): Promise<string> {
  const em = normEmail(email);
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await kv.set(`code:${pid}:${em}`, { code, name }, { ex: CODE_TTL });
  await kv.del(`tries:${pid}:${em}`);
  return code;
}

export type CheckResult =
  | { ok: true; name: string }
  | { ok: false; reason: "wrong" | "expired" | "locked" };

export async function checkCode(kv: KV, pid: string, email: string, code: string): Promise<CheckResult> {
  const em = normEmail(email);
  const codeKey = `code:${pid}:${em}`;
  const triesKey = `tries:${pid}:${em}`;
  const stored = await kv.get<{ code: string; name: string }>(codeKey);
  if (!stored) return { ok: false, reason: "expired" };

  if (stored.code === code.trim()) {
    await kv.del(codeKey);
    await kv.del(triesKey);
    return { ok: true, name: stored.name };
  }

  const tries = await kv.incr(triesKey);
  if (tries === 1) await kv.expire(triesKey, CODE_TTL);
  if (tries >= MAX_TRIES) {
    await kv.del(codeKey);
    await kv.del(triesKey);
    return { ok: false, reason: "locked" };
  }
  return { ok: false, reason: "wrong" };
}

export async function grantDownloads(kv: KV, tid: string): Promise<void> {
  await kv.set(`dl:${tid}`, DL_COUNT, { ex: DL_TTL });
}

export async function consumeDownload(kv: KV, tid: string): Promise<boolean> {
  const key = `dl:${tid}`;
  const left = await kv.decr(key);
  if (left >= 0) return true;
  // Exhausted or missing: DECR may have created/lowered the key. Undo it and make
  // sure it carries a TTL so no immortal negative key is left behind.
  await kv.incr(key);
  await kv.expire(key, DL_TTL);
  return false;
}

export async function refundDownload(kv: KV, tid: string): Promise<void> {
  const key = `dl:${tid}`;
  await kv.incr(key);
  await kv.expire(key, DL_TTL);
}
