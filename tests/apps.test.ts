import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { apps, filterApps, tileLabel } from "@/data/apps";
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
  it("has valid, distinct accents", () => {
    expect(apps.every((a) => /^#[0-9a-f]{6}$/i.test(a.accent))).toBe(true);
    expect(new Set(apps.map((a) => a.accent.toLowerCase())).size).toBe(apps.length);
  });
  it("keeps Resume Warehouse off the sign-in wall and in the second person", () => {
    const rw = apps.find((a) => a.id === "resumewarehouse")!;
    expect(rw.live).toBeUndefined();
    expect(JSON.stringify([rw.pitch, rw.why, rw.how])).not.toMatch(/\b(my|me|I)\b/);
  });
  it("labels tiles with their Live and Download badges", () => {
    const base = { ...apps[0], live: undefined, builds: undefined };
    expect(tileLabel(base)).toBe(`${base.name}, ${base.pitch}`);
    expect(tileLabel({ ...base, live: "https://x.test" })).toBe(`${base.name}, ${base.pitch}, live`);
    expect(tileLabel({ ...base, live: "https://x.test", builds: [{ id: "android", label: "APK" }] }))
      .toBe(`${base.name}, ${base.pitch}, live, download available`);
    expect(tileLabel({ ...base, builds: [] })).toBe(`${base.name}, ${base.pitch}`);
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
    expect(m("syncatch", "android", "app-arm64-release.apk")).toBe(true);
    expect(m("syncatch", "android", "app-arm-release.apk")).toBe(false);
    expect(m("syncatch", "android", "app-x86_64-release.apk")).toBe(false);
    expect(m("syncatch", "android", "app-x86-release.apk")).toBe(false);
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
  it("every build points at a current repo name", () => {
    for (const list of Object.values(builds)) for (const b of list) expect(b.repo).not.toBe("GroupTrace");
    expect(builds.thodari[0].repo).toBe("Thodari");
  });
});
