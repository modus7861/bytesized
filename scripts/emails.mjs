// Writes the account emails in supabase/templates from the words below: an HTML file to paste into Supabase, and a plain text twin for a mail service that takes both.
// Run with: npm run emails
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const link = type => `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}`;
export const EMAILS = {
  confirmation: { subject: "Confirm your email for ByteSized", title: "Confirm your email", lines: ["Thanks for signing up. Tap the button and you are signed in. You will not need to type your password."], button: "Confirm and sign in", type: "email", why: "You are getting this because someone signed up for ByteSized with this address. If that was not you, ignore this email and no account will be opened." },
  magic_link: { subject: "Your ByteSized sign-in link", title: "Sign in to ByteSized", lines: ["Here is the link you asked for. Tap the button to pick up where you left off."], button: "Sign in", type: "email", why: "If you did not ask for this, ignore it. Nobody can sign in without this email." },
  recovery: { subject: "Reset your ByteSized password", title: "Choose a new password", lines: ["Tap the button to open your account page, where you can set a new password. Your progress is not affected."], button: "Set a new password", type: "recovery", why: "If you did not ask for this, ignore it. Your password stays as it is." },
  email_change: { subject: "Confirm your new email for ByteSized", title: "Confirm your new email", lines: ["You asked to use {{ .NewEmail }} for your ByteSized account. Tap the button to confirm it."], button: "Confirm new email", type: "email_change", why: "If you did not ask for this, ignore it and your address stays as it is." },
};
const LIFE = "This link works once, for one hour.";
const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const html = e => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${e.subject}</title>
</head>
<body style="margin:0;padding:0;background:#eef3f7">
<div style="display:none;max-height:0;overflow:hidden">${e.lines[0].split(". ")[0].replace(/\.$/, "")}. ${LIFE}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f7"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #d5dfe8;border-radius:12px">
<tr><td style="padding:20px 28px;background:#10171f;border-radius:11px 11px 0 0;${FONT};font-size:20px;font-weight:700;color:#edf3f7">Byte<span style="color:#35d0dc">Sized</span></td></tr>
<tr><td style="padding:28px 28px 8px;${FONT};font-size:24px;line-height:1.3;font-weight:700;color:#10171f">${e.title}</td></tr>
${e.lines.map(l => `<tr><td style="padding:0 28px 20px;${FONT};font-size:16px;line-height:1.55;color:#2b3a48">${l}</td></tr>`).join("\n")}
<tr><td style="padding:0 28px 20px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#0e6f7a;border-radius:8px"><a href="${link(e.type)}" style="display:inline-block;padding:14px 26px;${FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${e.button}</a></td></tr></table></td></tr>
<tr><td style="padding:0 28px 24px;${FONT};font-size:14px;line-height:1.55;color:#2b3a48"><strong>${LIFE}</strong> After that, ask for a new one from the log-in page.</td></tr>
<tr><td style="padding:18px 28px 24px;border-top:1px solid #d5dfe8;${FONT};font-size:13px;line-height:1.55;color:#52677a">${e.why}</td></tr>
</table>
<p style="margin:16px 0 0;${FONT};font-size:12px;color:#52677a">ByteSized, study sessions for cybersecurity exams</p>
</td></tr></table>
</body>
</html>
`;
export const text = e => `${e.title}\n\n${e.lines.join("\n\n")}\n\n${e.button}:\n${link(e.type)}\n\n${LIFE} After that, ask for a new one from the log-in page.\n\n${e.why}\n\nByteSized, study sessions for cybersecurity exams\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL("../supabase/templates/", import.meta.url); mkdirSync(dir, { recursive: true });
  for (const [name, e] of Object.entries(EMAILS)) { writeFileSync(new URL(`${name}.html`, dir), html(e)); writeFileSync(new URL(`${name}.txt`, dir), text(e)); } console.log(`${Object.keys(EMAILS).length} emails written`);
}
