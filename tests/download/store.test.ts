import { beforeEach, describe, expect, it } from "vitest";
import { MemoryKv } from "../fakes/memoryKv";
import {
  allowRequest,
  allowVerify,
  checkCode,
  consumeDownload,
  grantDownloads,
  issueCode,
  refundDownload,
} from "@/lib/download/store";

let kv: MemoryKv;
beforeEach(() => {
  kv = new MemoryKv();
});

describe("allowRequest", () => {
  it("blocks the 4th request per email within an hour", async () => {
    for (let i = 0; i < 3; i++) expect(await allowRequest(kv, "a@b.com", `1.1.1.${i}`)).toBe(true);
    expect(await allowRequest(kv, "a@b.com", "1.1.1.9")).toBe(false);
  });
  it("counts differently-cased/spaced emails together", async () => {
    expect(await allowRequest(kv, " A@B.com", "1.1.1.1")).toBe(true);
    expect(await allowRequest(kv, "a@b.com", "1.1.1.2")).toBe(true);
    expect(await allowRequest(kv, "A@b.COM ", "1.1.1.3")).toBe(true);
    expect(await allowRequest(kv, "a@b.com", "1.1.1.4")).toBe(false);
  });
  it("blocks the 11th request per IP", async () => {
    for (let i = 0; i < 10; i++) expect(await allowRequest(kv, `u${i}@x.com`, "9.9.9.9")).toBe(true);
    expect(await allowRequest(kv, "u10@x.com", "9.9.9.9")).toBe(false);
  });
  it("allows again after the window", async () => {
    for (let i = 0; i < 3; i++) await allowRequest(kv, "a@b.com", "1.1.1.1");
    expect(await allowRequest(kv, "a@b.com", "1.1.1.1")).toBe(false);
    kv.advance(3601_000);
    expect(await allowRequest(kv, "a@b.com", "1.1.1.1")).toBe(true);
  });
});

describe("allowVerify", () => {
  it("allows 20 verifies per IP per hour, then blocks until the window ends", async () => {
    for (let i = 0; i < 20; i++) expect(await allowVerify(kv, "5.5.5.5")).toBe(true);
    expect(await allowVerify(kv, "5.5.5.5")).toBe(false);
    expect(await allowVerify(kv, "6.6.6.6")).toBe(true);
    kv.advance(3601_000);
    expect(await allowVerify(kv, "5.5.5.5")).toBe(true);
  });
  it("does not share a counter with the request limit", async () => {
    for (let i = 0; i < 10; i++) await allowRequest(kv, `u${i}@x.com`, "9.9.9.9");
    expect(await allowRequest(kv, "u10@x.com", "9.9.9.9")).toBe(false);
    expect(await allowVerify(kv, "9.9.9.9")).toBe(true);
  });
});

describe("issueCode / checkCode", () => {
  it("issues a 6-digit code that verifies once", async () => {
    const code = await issueCode(kv, "app", "a@b.com", "Ann");
    expect(code).toMatch(/^\d{6}$/);
    expect(await checkCode(kv, "app", "a@b.com", code)).toEqual({ ok: true, name: "Ann" });
    expect(await checkCode(kv, "app", "a@b.com", code)).toEqual({ ok: false, reason: "expired" });
  });
  it("is case/space insensitive on email", async () => {
    const code = await issueCode(kv, "app", " A@B.com", "Ann");
    expect(await checkCode(kv, "app", "a@b.COM ", code)).toEqual({ ok: true, name: "Ann" });
  });
  it("locks on the 5th wrong attempt, then correct code is expired", async () => {
    const code = await issueCode(kv, "app", "a@b.com", "Ann");
    const bad = code === "000000" ? "000001" : "000000";
    for (let i = 0; i < 4; i++)
      expect(await checkCode(kv, "app", "a@b.com", bad)).toEqual({ ok: false, reason: "wrong" });
    expect(await checkCode(kv, "app", "a@b.com", bad)).toEqual({ ok: false, reason: "locked" });
    expect(await checkCode(kv, "app", "a@b.com", code)).toEqual({ ok: false, reason: "expired" });
  });
  it("expires after 10 minutes", async () => {
    const code = await issueCode(kv, "app", "a@b.com", "Ann");
    kv.advance(601_000);
    expect(await checkCode(kv, "app", "a@b.com", code)).toEqual({ ok: false, reason: "expired" });
  });
  it("issuing a new code resets the attempt counter", async () => {
    let code = await issueCode(kv, "app", "a@b.com", "Ann");
    const bad = code === "000000" ? "000001" : "000000";
    for (let i = 0; i < 4; i++) await checkCode(kv, "app", "a@b.com", bad);
    code = await issueCode(kv, "app", "a@b.com", "Ann");
    const b2 = code === "000000" ? "000001" : "000000";
    expect(await checkCode(kv, "app", "a@b.com", b2)).toEqual({ ok: false, reason: "wrong" });
  });
});

describe("download allowance", () => {
  it("allows exactly 3 consumes", async () => {
    await grantDownloads(kv, "t1");
    for (let i = 0; i < 3; i++) expect(await consumeDownload(kv, "t1")).toBe(true);
    expect(await consumeDownload(kv, "t1")).toBe(false);
  });
  it("allows exactly 3 of 5 parallel consumes", async () => {
    await grantDownloads(kv, "t2");
    const r = await Promise.all(Array.from({ length: 5 }, () => consumeDownload(kv, "t2")));
    expect(r.filter(Boolean)).toHaveLength(3);
  });
  it("rejects unknown tid and leaves no negative key behind", async () => {
    expect(await consumeDownload(kv, "nope")).toBe(false);
    expect(await kv.get<number>("dl:nope")).toBe(0);
    kv.advance(86401_000);
    expect(await kv.get<number>("dl:nope")).toBeNull();
  });
  it("refund on an expired key does not leave an immortal key", async () => {
    await grantDownloads(kv, "t5");
    kv.advance(86401_000);
    await refundDownload(kv, "t5");
    expect(await kv.get<number>("dl:t5")).toBe(1);
    kv.advance(86401_000);
    expect(await kv.get<number>("dl:t5")).toBeNull();
  });
  it("refund restores one download", async () => {
    await grantDownloads(kv, "t3");
    for (let i = 0; i < 3; i++) await consumeDownload(kv, "t3");
    expect(await consumeDownload(kv, "t3")).toBe(false);
    await refundDownload(kv, "t3");
    expect(await consumeDownload(kv, "t3")).toBe(true);
  });
  it("expires after 24h", async () => {
    await grantDownloads(kv, "t4");
    kv.advance(86401_000);
    expect(await consumeDownload(kv, "t4")).toBe(false);
  });
});
