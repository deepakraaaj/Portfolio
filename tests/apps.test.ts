import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { apps, filterApps } from "@/data/apps";
import { builds } from "@/lib/download/builds";

describe("apps catalog", () => {
  it("has the 15 products with flagships first", () => {
    expect(apps).toHaveLength(15);
    expect(apps.filter((a) => a.flagship).map((a) => a.id)).toEqual(["syncatch", "thodari", "knightscope"]);
    expect(new Set(apps.map((a) => a.id)).size).toBe(15);
  });
  it("uses current display names", () => {
    expect(apps.find((a) => a.id === "thodari")!.name).toBe("Thodari");
    expect(apps.find((a) => a.id === "soundcraft")!.name).toBe("SoundCraft Studio");
    expect(apps.find((a) => a.id === "specarc")!.name).toBe("SpecArc");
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
    expect(filterApps(apps, "All")).toHaveLength(15);
  });
  it("builds.ts and apps.ts agree", () => {
    for (const a of apps) {
      expect((a.builds ?? []).map((b) => b.id)).toEqual((builds[a.id] ?? []).map((b) => b.id));
    }
  });
});
