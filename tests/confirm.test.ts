import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { appLink, readConfirm } from "../packages/shared/app/confirm";
import { EMAILS, html, text } from "../scripts/emails.mjs";

const read = (f: string) => readFileSync(f, "utf8"); const hash = "pkce_0123456789abcdef0123456789abcdef";
test("an email link is read in every form it can arrive in, and nothing else is", () => {
  for (const a of [`https://bytesized-alpha.vercel.app/auth/confirm?token_hash=${hash}&type=recovery`, `bytesized://auth/confirm?token_hash=${hash}&type=recovery`, `/auth/confirm?type=recovery&token_hash=${hash}`]) expect(readConfirm(a)).toEqual({ token_hash: hash, type: "recovery" });
  expect(readConfirm(`/auth/confirm?token_hash=${hash}`)?.type).toBe("email"); for (const bad of ["/auth/confirm", "/auth/confirm?token_hash=short", `/auth/confirm?token_hash=${hash}&type=admin`, "/auth/confirm?token_hash=%3Cscript%3E0123456789abcdef"]) expect(readConfirm(bad)).toBeNull();
});
test("a phone gets a way into the app, and a computer does not", () => {
  const c = readConfirm(`/x?token_hash=${hash}`)!; expect(appLink(c, "Mozilla/5.0 (Linux; Android 14; SM-A146B)")).toBe(`intent://auth/confirm?token_hash=${hash}&type=email#Intent;scheme=bytesized;package=app.bytesized.exam;end`);
  expect(appLink(c, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)")).toBe(`bytesized://auth/confirm?token_hash=${hash}&type=email`); expect(appLink(c, "Mozilla/5.0 (Windows NT 10.0)")).toBeNull();
});
test("the emails are up to date, short, and say when their link runs out", () => {
  const settings = read("supabase/config.toml"); expect(settings).toContain("otp_expiry = 3600");
  for (const [name, e] of Object.entries(EMAILS)) {
    const h = read(`supabase/templates/${name}.html`), t = read(`supabase/templates/${name}.txt`); expect(h, "run: npm run emails").toBe(html(e)); expect(t).toBe(text(e)); expect(settings).toContain(`subject = "${e.subject}"`);
    for (const x of [h, t]) { expect(x).toContain("works once, for one hour"); expect(x.match(/token_hash=/g)).toHaveLength(1); expect(x).not.toMatch(/ConfirmationURL|supabase|localhost|<img|!!|free|urgent|click here|act now/i); }
    expect([...h.matchAll(/href="([^"]+)"/g)].map(m => m[1])).toEqual([`{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${e.type}`]);
  }
});
test("the app and the site agree on who may open sign-in links", () => {
  const c = JSON.parse(read("config/public.json")); expect(c.androidCerts.testApk).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/); expect(read("mobile/app.config.ts")).toContain(`package: "${c.appId}"`); expect(read("mobile/app.config.ts")).toContain('path: "/auth/confirm"'); expect(JSON.parse(read("vercel.json")).rewrites[0].source).toContain(".well-known");
});
