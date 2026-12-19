import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { MemoryKv } from "../fakes/memoryKv";
import { __setDeps, getDeps, type Deps } from "@/lib/download/deps";
import { AssetUnavailable } from "@/lib/download/github";
import { POST as requestPOST } from "@/app/api/download/request/route";
import { POST as verifyPOST } from "@/app/api/download/verify/route";
import { GET as fileGET, HEAD as fileHEAD } from "@/app/api/download/file/route";

const SIGNED = "https://signed.example/f";
const BASE = "https://site.test";

type Msg = { to: string; subject: string; text: string; html: string };
let kv: MemoryKv;
let sent: Msg[];
let deps: Deps;
let bodies: string[];

beforeEach(() => {
  kv = new MemoryKv();
  sent = [];
  bodies = [];
  deps = {
    kv,
    send: async (m) => {
      sent.push(m);
    },
    secret: "s".repeat(32),
    githubToken: "ghp_test",
    ownerEmail: "owner@site.test",
    siteUrl: BASE,
    resolve: async () => SIGNED,
    now: () => 1_700_000_000_000,
  };
  __setDeps(deps);
});

afterEach(() => {
  __setDeps(null);
  vi.restoreAllMocks();
  // No response body from any route may leak upstream URLs.
  for (const b of bodies) {
    expect(b).not.toContain("api.github.com");
    expect(b).not.toContain("releases");
    expect(b).not.toContain("signed.example");
  }
});

async function record(res: Response): Promise<Response> {
  bodies.push(await res.clone().text());
  return res;
}

const post = (path: string, body: unknown, ip = "1.2.3.4") =>
  new Request(`${BASE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `${ip}, 10.0.0.1` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const doRequest = async (body: unknown, ip?: string) =>
  record(await requestPOST(post("/api/download/request", body, ip)));
const doVerify = async (body: unknown, ip?: string) =>
  record(await verifyPOST(post("/api/download/verify", body, ip)));
const doFile = async (url: string) => record(await fileGET(new Request(new URL(url, BASE))));

const codeFrom = (m: Msg) => m.text.match(/\b(\d{6})\b/)![1];

async function verified(productId = "syncatch", email = "Ann@Example.com ") {
  expect((await doRequest({ productId, name: "Ann", email })).status).toBe(200);
  const code = codeFrom(sent[sent.length - 1]);
  const res = await doVerify({ productId, email, code });
  expect(res.status).toBe(200);
  return (await res.json()) as { ok: true; token: string; builds: { id: string; label: string; url: string }[] };
}

describe("full flow", () => {
  it("request -> verify -> 3 downloads -> used up", async () => {
    const body = await verified();
    expect(body.ok).toBe(true);
    expect(typeof body.token).toBe("string");
    expect(body.builds.map((b) => b.id)).toEqual(["android", "linux", "windows"]);
    for (const b of body.builds) {
      expect(b.url).toBe(`/api/download/file?token=${encodeURIComponent(body.token)}&build=${b.id}`);
    }

    for (let i = 0; i < 3; i++) {
      const res = await doFile(body.builds[i].url);
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe(SIGNED);
    }
    const fourth = await doFile(body.builds[0].url);
    expect(fourth.status).toBe(302);
    expect(fourth.headers.get("location")).toMatch(/\/download\/expired\?reason=used$/);
  });

  it("sends code email, then link + owner emails, to the normalised address", async () => {
    await verified();
    expect(sent).toHaveLength(3);
    expect(sent[0].to).toBe("ann@example.com");
    expect(sent[0].subject).toContain("code");
    expect(sent[1].to).toBe("ann@example.com");
    expect(sent[1].text).toContain(`${BASE}/download?token=`);
    expect(sent[1].html).toContain("/download?token=");
    expect(sent[2].to).toBe("owner@site.test");
    expect(sent[2].text).toContain("ann@example.com");
  });

  it("link/owner email failure after verify does not fail the response", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await doRequest({ productId: "thodari", name: "Ann", email: "a@b.com" });
    const code = codeFrom(sent[0]);
    deps.send = async () => {
      throw new Error("smtp down");
    };
    const res = await doVerify({ productId: "thodari", email: "a@b.com", code });
    expect(res.status).toBe(200);
    expect(console.error).toHaveBeenCalled();
  });
});

describe("request validation", () => {
  it.each([
    ["unknown product", { productId: "nope", name: "Ann", email: "a@b.com" }],
    ["product without builds", { productId: "bro", name: "Ann", email: "a@b.com" }],
    ["bad email", { productId: "syncatch", name: "Ann", email: "not-an-email" }],
    ["too-long email", { productId: "syncatch", name: "Ann", email: `${"a".repeat(250)}@b.com` }],
    ["empty name", { productId: "syncatch", name: "   ", email: "a@b.com" }],
    ["name > 80", { productId: "syncatch", name: "a".repeat(81), email: "a@b.com" }],
    ["name with CRLF", { productId: "syncatch", name: "Ann\r\nBcc: x@y.com", email: "a@b.com" }],
    ["non-string name", { productId: "syncatch", name: 5, email: "a@b.com" }],
  ])("%s -> 400 invalid", async (_label, body) => {
    const res = await doRequest(body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(sent).toHaveLength(0);
  });

  it("malformed JSON -> 400 invalid", async () => {
    const res = await doRequest("{not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it("4th request for the same email -> 429", async () => {
    for (let i = 0; i < 3; i++)
      expect((await doRequest({ productId: "syncatch", name: "Ann", email: "a@b.com" }, `1.1.1.${i}`)).status).toBe(200);
    const res = await doRequest({ productId: "syncatch", name: "Ann", email: " A@B.com" }, "1.1.1.9");
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("send failure -> 502 email_failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    deps.send = async () => {
      throw new Error("smtp down");
    };
    const res = await doRequest({ productId: "syncatch", name: "Ann", email: "a@b.com" });
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "email_failed" });
  });
});

describe("verify", () => {
  it("wrong code -> 400 wrong, 5th -> locked", async () => {
    await doRequest({ productId: "syncatch", name: "Ann", email: "a@b.com" });
    const code = codeFrom(sent[0]);
    const bad = code === "000000" ? "000001" : "000000";
    for (let i = 0; i < 4; i++) {
      const res = await doVerify({ productId: "syncatch", email: "a@b.com", code: bad });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "wrong" });
    }
    const res = await doVerify({ productId: "syncatch", email: "a@b.com", code: bad });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "locked" });
  });

  it("no code issued -> 400 expired", async () => {
    const res = await doVerify({ productId: "syncatch", email: "a@b.com", code: "123456" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "expired" });
  });

  it("21st verify from one IP within an hour -> 429 rate_limited", async () => {
    for (let i = 0; i < 20; i++)
      expect((await doVerify({ productId: "syncatch", email: `u${i}@b.com`, code: "123456" }, "7.7.7.7")).status).toBe(400);
    const res = await doVerify({ productId: "syncatch", email: "u20@b.com", code: "123456" }, "7.7.7.7");
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "rate_limited" });
    expect((await doVerify({ productId: "syncatch", email: "u20@b.com", code: "123456" }, "8.8.8.8")).status).toBe(400);
    kv.advance(3601_000);
    expect((await doVerify({ productId: "syncatch", email: "u21@b.com", code: "123456" }, "7.7.7.7")).status).toBe(400);
  });

  it("invalid body -> 400 invalid", async () => {
    const res = await doVerify({ productId: "bro", email: "a@b.com", code: "123456" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });
});

describe("file", () => {
  it("tampered token -> 302 /download/expired", async () => {
    const { token } = await verified();
    const tampered = token.slice(0, -2) + (token.endsWith("A") ? "BB" : "AA");
    const res = await doFile(`/api/download/file?token=${encodeURIComponent(tampered)}&build=android`);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toMatch(/\/download\/expired$/);
  });

  it("missing token -> 302 /download/expired", async () => {
    const res = await doFile(`/api/download/file?build=android`);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toMatch(/\/download\/expired$/);
  });

  it("unknown build for a valid token -> 400 and does not consume", async () => {
    const { token, builds } = await verified("thodari");
    const res = await doFile(`/api/download/file?token=${encodeURIComponent(token)}&build=linux`);
    expect(res.status).toBe(400);
    for (let i = 0; i < 3; i++) expect((await doFile(builds[0].url)).status).toBe(302);
    expect((await doFile(builds[0].url)).headers.get("location")).toMatch(/reason=used$/);
  });

  it("resolve failure -> 503 and refunds the download", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { builds } = await verified();
    deps.resolve = async () => {
      throw new AssetUnavailable();
    };
    const res = await doFile(builds[0].url);
    expect(res.status).toBe(503);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(await res.text()).toContain("Download temporarily unavailable");

    deps.resolve = async () => SIGNED;
    for (let i = 0; i < 3; i++) {
      const ok = await doFile(builds[0].url);
      expect(ok.headers.get("location")).toBe(SIGNED);
    }
  });

  it("HEAD has no side effects and leaves the allowance intact", async () => {
    let resolved = 0;
    deps.resolve = async () => {
      resolved++;
      return SIGNED;
    };
    const { builds } = await verified();
    for (let i = 0; i < 5; i++) {
      const res = fileHEAD();
      expect(res.status).toBe(405);
      expect(res.headers.get("cache-control")).toBe("no-store");
      expect(res.body).toBeNull();
    }
    expect(resolved).toBe(0);
    for (let i = 0; i < 3; i++) expect((await doFile(builds[0].url)).headers.get("location")).toBe(SIGNED);
    expect((await doFile(builds[0].url)).headers.get("location")).toMatch(/reason=used$/);
  });

  it("looks up builds by the token's product, passing the github token", async () => {
    const seen: { repo: string; token: string }[] = [];
    deps.resolve = async (b, t) => {
      seen.push({ repo: b.repo, token: t });
      return SIGNED;
    };
    const { token } = await verified("knightscope");
    await doFile(`/api/download/file?token=${encodeURIComponent(token)}&build=android&product=syncatch`);
    expect(seen).toEqual([{ repo: "knightscope", token: "ghp_test" }]);
  });
});

describe("getDeps fail-closed", () => {
  const ENV = [
    "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "DOWNLOAD_TOKEN_SECRET", "GMAIL_USER",
    "GMAIL_APP_PASSWORD", "OWNER_NOTIFY_EMAIL", "GITHUB_TOKEN", "SITE_URL",
  ];
  const full = () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.test";
    process.env.UPSTASH_REDIS_REST_TOKEN = "t";
    process.env.DOWNLOAD_TOKEN_SECRET = "x".repeat(32);
    process.env.GMAIL_USER = "me@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "pw";
    process.env.OWNER_NOTIFY_EMAIL = "me@gmail.com";
    process.env.GITHUB_TOKEN = "ghp";
    process.env.SITE_URL = "https://site.test/";
  };
  let saved: Record<string, string | undefined>;
  beforeEach(() => {
    saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
    __setDeps(null);
  });
  afterEach(() => {
    for (const k of ENV) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });

  it("builds once from full env, trailing slash trimmed", () => {
    full();
    const d = getDeps();
    expect(d.siteUrl).toBe("https://site.test");
    expect(getDeps()).toBe(d);
  });

  it("throws on a short secret", () => {
    full();
    process.env.DOWNLOAD_TOKEN_SECRET = "short";
    expect(() => getDeps()).toThrow();
  });

  it("throws on missing env", () => {
    full();
    delete process.env.GITHUB_TOKEN;
    expect(() => getDeps()).toThrow();
  });

  it("routes return 500 server_misconfigured", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    full();
    delete process.env.DOWNLOAD_TOKEN_SECRET;
    const res = await doRequest({ productId: "syncatch", name: "Ann", email: "a@b.com" });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server_misconfigured" });
    const f = await doFile(`/api/download/file?token=x.y&build=android`);
    expect(f.status).toBe(500);
  });
});
