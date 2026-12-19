import { createHmac, timingSafeEqual } from "node:crypto";

export interface TokenPayload {
  tid: string;
  pid: string;
  em: string;
  exp: number; // epoch ms
}

const TTL_MS = 24 * 60 * 60 * 1000;

const sign = (part: string, secret: string) =>
  createHmac("sha256", secret).update(part).digest("base64url");

export function createToken(
  p: Omit<TokenPayload, "exp">,
  secret: string,
  now: number = Date.now(),
): { token: string; payload: TokenPayload } {
  const payload: TokenPayload = { ...p, exp: now + TTL_MS };
  const part = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return { token: `${part}.${sign(part, secret)}`, payload };
}

export function verifyToken(
  token: string,
  secret: string,
  now: number = Date.now(),
): TokenPayload | null {
  try {
    const pieces = token.split(".");
    if (pieces.length !== 2) return null;
    const [part, sig] = pieces;
    const expected = Buffer.from(sign(part, secret));
    const given = Buffer.from(sig);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    const p = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    if (
      typeof p?.tid !== "string" ||
      typeof p.pid !== "string" ||
      typeof p.em !== "string" ||
      typeof p.exp !== "number"
    )
      return null;
    if (now > p.exp) return null;
    return p as TokenPayload;
  } catch {
    return null;
  }
}
