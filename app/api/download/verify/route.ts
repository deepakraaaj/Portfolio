import { randomUUID } from "node:crypto";
import { getDeps, type Deps } from "@/lib/download/deps";
import { allowVerify, checkCode, grantDownloads, normEmail } from "@/lib/download/store";
import { createToken } from "@/lib/download/token";
import { linkEmail, ownerEmail } from "@/lib/download/mailer";
import { clientIp, downloadable, fileUrl, json, misconfigured, errName, readJson, validEmail } from "@/lib/download/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  let deps: Deps;
  try {
    deps = getDeps();
  } catch {
    console.error("download/verify: server misconfigured");
    return misconfigured();
  }

  if (!(await allowVerify(deps.kv, clientIp(req)))) return json({ error: "rate_limited" }, 429);

  const body = await readJson(req);
  const product = downloadable(body?.productId);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  if (!body || !product || !validEmail(body.email) || code.length < 1 || code.length > 12)
    return json({ error: "invalid" }, 400);
  const email = normEmail(body.email);
  const pid = body.productId as string;

  const check = await checkCode(deps.kv, pid, email, code);
  if (!check.ok) return json({ error: check.reason }, 400);

  const { token, payload } = createToken({ tid: randomUUID(), pid, em: email }, deps.secret, deps.now());
  await grantDownloads(deps.kv, payload.tid);

  const link = `${deps.siteUrl}/download?token=${encodeURIComponent(token)}`;
  try {
    await deps.send({ to: email, ...linkEmail(check.name, product.name, link) });
  } catch (e) {
    console.error("download/verify: link email failed", errName(e));
  }
  try {
    await deps.send({
      to: deps.ownerEmail,
      ...ownerEmail({ name: check.name, email, productName: product.name, at: new Date(deps.now()) }),
    });
  } catch (e) {
    console.error("download/verify: owner email failed", errName(e));
  }

  return json({
    ok: true,
    token,
    builds: product.builds.map((b) => ({ id: b.id, label: b.label, url: fileUrl(token, b.id) })),
  });
}
