import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { apps, filterApps } from "@/data/apps";
import { builds } from "@/lib/download/builds";

describe("apps catalog", () => {
  it("has the 13 products with flagships first", () => {
    expect(apps).toHaveLength(13);
    expect(apps.map((a) => a.id)).toEqual([
      "syncatch", "thodari", "knightscope", "raceum", "resumewarehouse", "specarc", "thunai",
      "omnidot", "gallery", "bro", "stash", "trustlens", "soundcraft",
    ]);
    expect(apps.filter((a) => a.flagship).map((a) => a.id)).toEqual(["syncatch", "thodari", "knightscope"]);
    expect(new Set(apps.map((a) => a.id)).size).toBe(13);
  });
  it("keeps copy short and free of em dashes", () => {
    for (const a of apps) {
      expect(a.pitch.split(/\s+/).length, a.id).toBeLessThanOrEqual(8);
      expect(a.how, a.id).toHaveLength(3);
      expect(JSON.stringify([a.pitch, a.why, a.how]), a.id).not.toMatch(/[\u2013\u2014]/);
    }
  });
  it("uses current display names", () => {
    expect(apps.find((a) => a.id === "thodari")!.name).toBe("Thodari");
    expect(apps.find((a) => a.id === "soundcraft")!.name).toBe("SoundCraft Studio");
    expect(apps.find((a) => a.id === "specarc")!.name).toBe("SpecArc");
  });
  it("points every screenshot and logo at a file under public/", () => {
    const paths = apps.flatMap((a) => [a.screenshot, a.screenshotDark, a.logo]).filter((p): p is string => !!p);
    for (const p of paths) expect(existsSync(join(process.cwd(), "public", p)), p).toBe(true);
  });
  it("has valid accents", () => {
    expect(apps.every((a) => /^#[0-9a-f]{6}$/i.test(a.accent))).toBe(true);
  });
  it("hides private repos and release info", () => {
    expect(apps.find((a) => a.id === "knightscope")!.source).toBeUndefined();
    expect(apps.find((a) => a.id === "gallery")!.source).toBeUndefined();
    expect(JSON.stringify(apps)).not.toMatch(/github\.com\/deepakraaaj\/(knightscope|gallery)|releases/);
  });
  it("lists builds only for downloadable products", () => {
    expect(apps.filter((a) => a.builds?.length).map((a) => a.id).sort()).toEqual([
      "gallery", "knightscope", "omnidot", "syncatch", "thodari",
    ]);
  });
  it("filters by chip", () => {
    expect(filterApps(apps, "Mobile").every((a) => a.categories.includes("Mobile"))).toBe(true);
    expect(filterApps(apps, "All")).toHaveLength(13);
  });
  it("builds.ts and apps.ts agree", () => {
    for (const a of apps) {
      expect(a.builds ?? []).toEqual((builds[a.id] ?? []).map((b) => ({ id: b.id, label: b.label })));
    }
  });
  it("build regexes match real asset names and reject siblings", () => {
    const m = (app: string, id: string, name: string) => builds[app].find((b) => b.id === id)!.asset.test(name);
    expect(m("syncatch", "android", "app-universal-release.apk")).toBe(true);
    expect(m("syncatch", "android", "app-universal-release.aab")).toBe(false);
    expect(m("syncatch", "linux", "SynCatch_0.7.10_amd64.deb")).toBe(true);
    expect(m("syncatch", "windows", "SynCatch_0.7.10_x64-setup.exe")).toBe(true);
    expect(m("thodari", "android", "Thodari-v0.1.2.apk")).toBe(true);
    expect(m("thodari", "android", "Thodari.apk")).toBe(false);
    expect(m("knightscope", "android", "KnightScope-1.0.3.apk")).toBe(true);
    expect(m("knightscope", "android", "KnightScope-1.0.3.apk.sha256")).toBe(false);
    expect(m("omnidot", "android", "OmniDot-v1.3.0.apk")).toBe(true);
    expect(m("gallery", "android", "gallery-v0.1.0.apk")).toBe(true);
  });
});
