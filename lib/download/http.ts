import "server-only";
import { apps } from "@/data/apps";
import { builds, type AppBuild } from "@/lib/download/builds";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;

export const noStore = { "Cache-Control": "no-store" };

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: noStore });

export const misconfigured = () => json({ error: "server_misconfigured" }, 500);

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export function validEmail(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const e = v.trim();
  return e.length <= 254 && EMAIL_RE.test(e) && !CONTROL_RE.test(e);
}

export function cleanName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const n = v.trim();
  return n.length >= 1 && n.length <= 80 && !CONTROL_RE.test(n) ? n : null;
}

// A product is downloadable only if it is listed and has server-side builds.
export function downloadable(productId: unknown): { name: string; builds: AppBuild[] } | null {
  if (typeof productId !== "string") return null;
  const app = apps.find((a) => a.id === productId);
  const list = Object.hasOwn(builds, productId) ? builds[productId] : undefined;
  return app && list?.length ? { name: app.name, builds: list } : null;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export const fileUrl = (token: string, buildId: string) =>
  `/api/download/file?token=${encodeURIComponent(token)}&build=${encodeURIComponent(buildId)}`;

// Log only the error class: messages may carry upstream URLs or credentials.
export const errName = (e: unknown) => (e instanceof Error ? e.name : "unknown");
