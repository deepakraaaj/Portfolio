import "server-only";
import nodemailer from "nodemailer";

export interface SendFn {
  (msg: { to: string; subject: string; text: string; html: string }): Promise<void>;
}

type Email = { subject: string; text: string; html: string };

export function gmailSend(user: string, appPassword: string): SendFn {
  const transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass: appPassword } });
  return async (msg) => {
    await transport.sendMail({ from: user, ...msg });
  };
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function layout(heading: string, bodyHtml: string, footer: string): string {
  return `<div style="background:#f4f4f5;padding:24px 12px;font-family:${FONT};">
<div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;color:#27272a;">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#18181b;">${heading}</h1>
${bodyHtml}
<p style="margin:24px 0 0;font-size:13px;color:#71717a;">${footer}</p>
</div></div>`;
}

const p = (s: string) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${s}</p>`;

export function codeEmail(name: string, productName: string, code: string): Email {
  const subject = `Your ${productName} download code: ${code}`;
  const text = `Hi ${name},\n\nYour ${productName} download code is ${code}.\n\nThe code expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`;
  const html = layout(
    `Your ${esc(productName)} download code`,
    p(`Hi ${esc(name)}, enter this code to continue:`) +
      `<div style="margin:0 0 16px;padding:16px;background:#eef2ff;border-radius:8px;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;color:#4f46e5;font-family:monospace;">${esc(code)}</div>` +
      p("The code expires in 10 minutes."),
    "If you didn't request this, you can ignore this email.",
  );
  return { subject, text, html };
}

export function linkEmail(name: string, productName: string, link: string): Email {
  const subject = `Your ${productName} download link`;
  const text = `Hi ${name},\n\nHere is your ${productName} download link:\n${link}\n\nThis link works for 3 downloads within 24 hours.`;
  const html = layout(
    `Your ${esc(productName)} download is ready`,
    p(`Hi ${esc(name)}, thanks for verifying your email.`) +
      `<p style="margin:0 0 16px;"><a href="${esc(link)}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:8px;">Download ${esc(productName)}</a></p>` +
      p("This link works for 3 downloads within 24 hours."),
    "If the button doesn't work, paste the link from the plain-text version into your browser.",
  );
  return { subject, text, html };
}

export function ownerEmail(v: { name: string; email: string; productName: string; at: Date }): Email {
  const when = v.at.toISOString();
  const subject = `New download: ${v.productName} by ${v.name}`;
  const text = `${v.name} <${v.email}> downloaded ${v.productName} at ${when}.`;
  const html = layout(
    `New download: ${esc(v.productName)}`,
    p(`<strong>${esc(v.name)}</strong> (${esc(v.email)}) downloaded ${esc(v.productName)}.`) + p(esc(when)),
    "Sent by your portfolio.",
  );
  return { subject, text, html };
}
