import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AppBuild } from "@/lib/download/builds";
import { AssetUnavailable, __clearCache, resolveAssetUrl } from "@/lib/download/github";

const mk = (repo: string, asset: RegExp): AppBuild => ({ id: "android", label: "APK", owner: "o", repo, asset });
const release = (names: string[]) => ({ assets: names.map((name, i) => ({ id: 100 + i, name })) });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function fake(names: string[], assetRes?: Response, latestStatus = 200) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url); void init;
    if (u.endsWith("/releases/latest")) return json(release(names), latestStatus);
    return assetRes ?? new Response(null, { status: 302, headers: { Location: "https://signed.example/x" } });
  });
}
const f = (m: ReturnType<typeof fake>) => m as unknown as typeof fetch;

beforeEach(() => __clearCache());

describe("resolveAssetUrl", () => {
  it("picks the matching asset and returns Location", async () => {
    const m = fake(["app.aab", "app-universal-release.apk"]);
    expect(await resolveAssetUrl(mk("r", /\.apk$/), "tok", f(m))).toBe("https://signed.example/x");
    expect(String(m.mock.calls[1][0])).toBe("https://api.github.com/repos/o/r/releases/assets/101");
    const init = m.mock.calls[1][1] as RequestInit;
    expect(init.redirect).toBe("manual");
    expect((init.headers as Record<string, string>).Accept).toBe("application/octet-stream");
  });
  it("picks Thodari-v*.apk over Thodari.apk", async () => {
    const m = fake(["Thodari-v0.1.2.apk", "Thodari.apk"]);
    await resolveAssetUrl(mk("g", /^Thodari-v.*\.apk$/), "t", f(m));
    expect(String(m.mock.calls[1][0])).toMatch(/assets\/100$/);
  });
  it("picks the apk not its sha256", async () => {
    const m = fake(["KnightScope-1.0.3.apk", "KnightScope-1.0.3.apk.sha256"]);
    await resolveAssetUrl(mk("k", /\.apk$/), "t", f(m));
    expect(String(m.mock.calls[1][0])).toMatch(/assets\/100$/);
  });
  it("sends Authorization and API headers on both requests", async () => {
    const m = fake(["a.apk"]);
    await resolveAssetUrl(mk("h", /\.apk$/), "secret", f(m));
    for (const c of m.mock.calls) {
      const h = (c[1] as RequestInit).headers as Record<string, string>;
      expect(h.Authorization).toBe("Bearer secret");
    }
    const h0 = (m.mock.calls[0][1] as RequestInit).headers as Record<string, string>;
    expect(h0.Accept).toBe("application/vnd.github+json");
    expect(h0["X-GitHub-Api-Version"]).toBe("2022-11-28");
  });
  it.each([404, 403, 500])("throws AssetUnavailable on %i from latest", async (s) => {
    await expect(resolveAssetUrl(mk("e" + s, /\.apk$/), "t", f(fake([], undefined, s)))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws AssetUnavailable when nothing matches", async () => {
    await expect(resolveAssetUrl(mk("n", /\.apk$/), "t", f(fake(["a.zip"])))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws on a 302 without Location", async () => {
    const m = fake(["a.apk"], new Response(null, { status: 302 }));
    await expect(resolveAssetUrl(mk("l", /\.apk$/), "t", f(m))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws on a 301 to api.github.com (renamed repo), never returning the API URL", async () => {
    const loc = "https://api.github.com/repositories/1/releases/assets/100";
    const m = fake(["a.apk"], new Response(null, { status: 301, headers: { Location: loc } }));
    await expect(resolveAssetUrl(mk("r301", /\.apk$/), "t", f(m))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws on a 302 whose Location is api.github.com", async () => {
    const loc = "https://api.github.com/repositories/1/releases/assets/100";
    const m = fake(["a.apk"], new Response(null, { status: 302, headers: { Location: loc } }));
    await expect(resolveAssetUrl(mk("rapi", /\.apk$/), "t", f(m))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws on a non-https Location", async () => {
    const m = fake(["a.apk"], new Response(null, { status: 302, headers: { Location: "http://objects.githubusercontent.com/x" } }));
    await expect(resolveAssetUrl(mk("rhttp", /\.apk$/), "t", f(m))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("accepts a 307 to the release-assets CDN", async () => {
    const loc = "https://release-assets.githubusercontent.com/x?sig=1";
    const m = fake(["a.apk"], new Response(null, { status: 307, headers: { Location: loc } }));
    expect(await resolveAssetUrl(mk("r307", /\.apk$/), "t", f(m))).toBe(loc);
  });
  it("throws on a non-redirect asset status", async () => {
    const m = fake(["a.apk"], new Response(null, { status: 403 }));
    await expect(resolveAssetUrl(mk("s", /\.apk$/), "t", f(m))).rejects.toBeInstanceOf(AssetUnavailable);
  });
  it("throws AssetUnavailable when fetch rejects, without leaking URLs", async () => {
    const m = vi.fn(async () => { throw new Error("boom https://api.github.com/secret"); });
    const err = await resolveAssetUrl(mk("x", /\.apk$/), "t", m as unknown as typeof fetch).catch((e) => e);
    expect(err).toBeInstanceOf(AssetUnavailable);
    expect(err.message).not.toMatch(/https?:|github/i);
  });
  it("caches latest per repo for 5 minutes but never the asset step", async () => {
    vi.useFakeTimers();
    try {
      const m = fake(["a.apk"]);
      await resolveAssetUrl(mk("c", /\.apk$/), "t", f(m));
      await resolveAssetUrl(mk("c", /\.apk$/), "t", f(m));
      expect(m.mock.calls.filter((c) => String(c[0]).endsWith("/latest"))).toHaveLength(1);
      expect(m.mock.calls.filter((c) => String(c[0]).includes("/assets/"))).toHaveLength(2);
      vi.advanceTimersByTime(5 * 60_000 + 1);
      await resolveAssetUrl(mk("c", /\.apk$/), "t", f(m));
      expect(m.mock.calls.filter((c) => String(c[0]).endsWith("/latest"))).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
