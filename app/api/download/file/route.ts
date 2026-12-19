import { getDeps, type Deps } from "@/lib/download/deps";
import { builds } from "@/lib/download/builds";
import { consumeDownload, refundDownload } from "@/lib/download/store";
import { verifyToken } from "@/lib/download/token";
import { errName, misconfigured, noStore } from "@/lib/download/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const redirect = (location: string) =>
  new Response(null, { status: 302, headers: { Location: location, "Referrer-Policy": "no-referrer", ...noStore } });

function page(status: number, title: string, message: string): Response {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#fafafa;color:#18181b}main{max-width:28rem;padding:2rem;text-align:center}h1{font-size:1.5rem;margin:0 0 .75rem}p{color:#52525b;line-height:1.6;margin:0 0 1.5rem}a{display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600;padding:.65rem 1.25rem;border-radius:.6rem}@media(prefers-color-scheme:dark){body{background:#09090b;color:#fafafa}p{color:#a1a1aa}a{background:#818cf8;color:#09090b}}</style></head>
<body><main><h1>${title}</h1><p>${message}</p><a href="/#apps">Back to apps</a></main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...noStore } });
}

// Next auto-answers HEAD by running GET, which would spend a download (link
// previewers and scanners send HEAD). Answer it here with no side effects.
export function HEAD(): Response {
  return new Response(null, { status: 405, headers: { Allow: "GET", ...noStore } });
}

export async function GET(req: Request): Promise<Response> {
  let deps: Deps;
  try {
    deps = getDeps();
  } catch {
    console.error("download/file: server misconfigured");
    return misconfigured();
  }

  const url = new URL(req.url);
  const expired = new URL("/download/expired", url);
  const payload = verifyToken(url.searchParams.get("token") ?? "", deps.secret, deps.now());
  if (!payload) return redirect(expired.href);

  // Product comes from the signed token, never from the query string.
  const buildId = url.searchParams.get("build");
  const build = Object.hasOwn(builds, payload.pid)
    ? builds[payload.pid].find((b) => b.id === buildId)
    : undefined;
  if (!build) return page(400, "Unknown download", "That download option doesn't exist for this app.");

  if (!(await consumeDownload(deps.kv, payload.tid))) {
    expired.searchParams.set("reason", "used");
    return redirect(expired.href);
  }

  let location: string;
  try {
    location = await deps.resolve(build, deps.githubToken);
  } catch (e) {
    await refundDownload(deps.kv, payload.tid);
    console.error("download/file: asset unavailable", errName(e));
    return page(
      503,
      "Download temporarily unavailable",
      "We couldn't fetch this download right now. Your download wasn't used up, so please try again in a few minutes.",
    );
  }
  return redirect(location);
}
