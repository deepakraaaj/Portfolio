import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock("nodemailer", () => ({ default: { createTransport }, createTransport }));

import { codeEmail, linkEmail, ownerEmail, gmailSend } from "@/lib/download/mailer";

describe("mailer templates", () => {
  it("code email has code in subject and body, and expiry", () => {
    const m = codeEmail("Ann", "SynCatch", "123456");
    expect(m.subject).toBe("Your SynCatch download code: 123456");
    expect(m.text).toContain("123456");
    expect(m.html).toContain("123456");
    expect(m.text).toContain("The code expires in 10 minutes.");
    expect(m.html).toContain("The code expires in 10 minutes.");
  });

  it("link email has link and limits", () => {
    const m = linkEmail("Ann", "SynCatch", "https://x.dev/api/download/file?token=a&b=1");
    expect(m.subject).toBe("Your SynCatch download link");
    expect(m.text).toContain("https://x.dev/api/download/file?token=a&b=1");
    expect(m.html).toContain("https://x.dev/api/download/file?token=a&amp;b=1");
    expect(m.text).toContain("This link works for 3 downloads within 24 hours.");
    expect(m.html).toContain("This link works for 3 downloads within 24 hours.");
    expect(m.html).toContain("#4f46e5");
  });

  it("owner email has name, email, product", () => {
    const m = ownerEmail({ name: "Ann", email: "a@b.com", productName: "SynCatch", at: new Date("2026-01-02T03:04:05Z") });
    expect(m.subject).toBe("New download: SynCatch by Ann");
    for (const s of ["Ann", "a@b.com", "SynCatch"]) {
      expect(m.text).toContain(s);
      expect(m.html).toContain(s);
    }
  });

  it("escapes user-controlled values in html", () => {
    const n = "<script>x</script>";
    for (const m of [
      codeEmail(n, n, "1"),
      linkEmail(n, n, '"><script>x</script>'),
      ownerEmail({ name: n, email: n, productName: n, at: new Date() }),
    ]) {
      expect(m.html).not.toContain("<script>");
    }
    expect(codeEmail(n, "P", "1").html).toContain("&lt;script&gt;x&lt;/script&gt;");
  });
});

describe("gmailSend", () => {
  it("wires message into the transport and rejects on failure", async () => {
    sendMail.mockResolvedValueOnce(undefined);
    const send = gmailSend("me@gmail.com", "pw");
    await send({ to: "a@b.com", subject: "s", text: "t", html: "<p>h</p>" });
    expect(createTransport).toHaveBeenCalledWith({ service: "gmail", auth: { user: "me@gmail.com", pass: "pw" } });
    expect(sendMail).toHaveBeenCalledWith({ from: "me@gmail.com", to: "a@b.com", subject: "s", text: "t", html: "<p>h</p>" });
    sendMail.mockRejectedValueOnce(new Error("smtp down"));
    await expect(send({ to: "a@b.com", subject: "s", text: "t", html: "h" })).rejects.toThrow("smtp down");
  });
});
