import "server-only";
import { Redis } from "@upstash/redis";
import type { KV } from "@/lib/download/store";
import { gmailSend, type SendFn } from "@/lib/download/mailer";
import { resolveAssetUrl } from "@/lib/download/github";

export interface Deps {
  kv: KV;
  send: SendFn;
  secret: string;
  githubToken: string;
  ownerEmail: string;
  siteUrl: string;
  resolve: typeof resolveAssetUrl;
  now: () => number;
}

export class Misconfigured extends Error {
  constructor() {
    super("Download service is not configured");
    this.name = "Misconfigured";
  }
}

const REQUIRED = [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "DOWNLOAD_TOKEN_SECRET",
  "GMAIL_USER",
  "GMAIL_APP_PASSWORD",
  "OWNER_NOTIFY_EMAIL",
  "GITHUB_TOKEN",
] as const;

// Thin adapter so the KV interface stays independent of Upstash's generic typings.
function redisKv(r: Redis): KV {
  return {
    get: <T>(key: string) => r.get<T>(key),
    set: (key, value, opts) => (opts ? r.set(key, value, { ex: opts.ex }) : r.set(key, value)),
    del: (key) => r.del(key),
    incr: (key) => r.incr(key),
    decr: (key) => r.decr(key),
    expire: (key, seconds) => r.expire(key, seconds),
  };
}

let cached: Deps | null = null;

// Built lazily on first use (never at import time, so `next build` needs no env)
// and cached for the life of the server instance. Fails closed on missing config.
export function getDeps(): Deps {
  if (cached) return cached;
  const env = process.env;
  if (REQUIRED.some((k) => !env[k]?.trim())) throw new Misconfigured();
  const secret = env.DOWNLOAD_TOKEN_SECRET!;
  if (secret.length < 32) throw new Misconfigured();
  const rawSite =
    env.SITE_URL?.trim() ||
    (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  if (!rawSite) throw new Misconfigured();

  cached = {
    kv: redisKv(new Redis({ url: env.UPSTASH_REDIS_REST_URL!, token: env.UPSTASH_REDIS_REST_TOKEN! })),
    send: gmailSend(env.GMAIL_USER!, env.GMAIL_APP_PASSWORD!),
    secret,
    githubToken: env.GITHUB_TOKEN!,
    ownerEmail: env.OWNER_NOTIFY_EMAIL!,
    siteUrl: rawSite.replace(/\/+$/, ""),
    resolve: resolveAssetUrl,
    now: Date.now,
  };
  return cached;
}

export function __setDeps(d: Deps | null): void {
  cached = d;
}
