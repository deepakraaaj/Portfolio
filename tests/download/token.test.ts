import { describe, it, expect } from "vitest";
import { createToken, verifyToken } from "@/lib/download/token";

const secret = "test-secret";
const base = { tid: "t1", pid: "syncatch", em: "you@gmail.com" };
const now = 1_700_000_000_000;

function flip(s: string, i: number) {
  const c = s[i] === "A" ? "B" : "A";
  return s.slice(0, i) + c + s.slice(i + 1);
}

describe("download token", () => {
  it("round trips", () => {
    const { token, payload } = createToken(base, secret, now);
    expect(payload.exp).toBe(now + 24 * 60 * 60 * 1000);
    expect(verifyToken(token, secret, now)).toEqual(payload);
  });
  it("rejects tampered payload", () => {
    const { token } = createToken(base, secret, now);
    expect(verifyToken(flip(token, 3), secret, now)).toBeNull();
  });
  it("rejects tampered signature", () => {
    const { token } = createToken(base, secret, now);
    const dot = token.indexOf(".");
    expect(verifyToken(flip(token, dot + 3), secret, now)).toBeNull();
  });
  it("rejects a different secret", () => {
    const { token } = createToken(base, secret, now);
    expect(verifyToken(token, "other", now)).toBeNull();
  });
  it("enforces expiry boundary", () => {
    const { token, payload } = createToken(base, secret, now);
    expect(verifyToken(token, secret, payload.exp + 1)).toBeNull();
    expect(verifyToken(token, secret, payload.exp - 1)).toEqual(payload);
  });
  it("returns null for garbage without throwing", () => {
    for (const g of ["", "a.b.c", "abc", ".", "a."]) {
      expect(verifyToken(g, secret, now)).toBeNull();
    }
  });
});
