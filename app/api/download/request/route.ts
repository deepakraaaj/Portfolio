import { getDeps, type Deps } from "@/lib/download/deps";
import { allowRequest, issueCode, normEmail } from "@/lib/download/store";
import { codeEmail } from "@/lib/download/mailer";
import { cleanName, clientIp, downloadable, json, misconfigured, errName, readJson, validEmail } from "@/lib/download/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  let deps: Deps;
  try {
    deps = getDeps();
  } catch {
    console.error("download/request: server misconfigured");
    return misconfigured();
  }

  const body = await readJson(req);
  const product = downloadable(body?.productId);
  const name = cleanName(body?.name);
  if (!body || !product || !name || !validEmail(body.email)) return json({ error: "invalid" }, 400);
  const email = normEmail(body.email);
  const pid = body.productId as string;

  if (!(await allowRequest(deps.kv, email, clientIp(req)))) return json({ error: "rate_limited" }, 429);

  const code = await issueCode(deps.kv, pid, email, name);
  try {
    await deps.send({ to: email, ...codeEmail(name, product.name, code) });
  } catch (e) {
    console.error("download/request: code email failed", errName(e));
    return json({ error: "email_failed" }, 502);
  }
  return json({ ok: true });
}
