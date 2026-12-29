# Email and automatic sign-in

What happens when somebody signs up in the phone app: they get one email, tap its button, and the app opens already signed in, on the welcome where they make their character. They never type the password again.

## What the code does

| Step | Where |
| --- | --- |
| The email holds one link: `https://bytesized-alpha.vercel.app/auth/confirm` with a one-time code | `scripts/emails.mjs`, `supabase/templates/` |
| Android opens that address in the app, because the site's `/.well-known/assetlinks.json` names the app | `mobile/app.config.ts`, `config/public.json`, `vite.config.ts` |
| The app takes the code out of the address, trades it for a session and shows Signing you in | `mobile/src/platform/link.ts` |
| The session goes into Android Keystore or the iPhone Keychain through `expo-secure-store` | `mobile/src/platform/vault.ts` |
| A new account goes to the welcome: character, then the tour, then choosing a path | `homeFor`, `Welcome.tsx`, `Tour.tsx` |
| No app on the phone, or a computer: a web page with one button does the same | `src/pages/Confirm.tsx` |
| The link was opened somewhere else: coming back to the app signs in with what was typed there | `packages/shared/app/authForm.ts` |

The page asks for one tap before it uses the code. Mail scanners open links before people do, and a link that worked on opening would already be spent. Links that Supabase makes itself (`ConfirmationURL`) also still open the app, through `bytesized://login`.

## Set it up

Nothing in this repository can change these. They are settings in dashboards.

### 1. Put the site live

Merge the pull request. `/auth/confirm` and `/.well-known/assetlinks.json` exist only after that. Android checks the second one when the app is installed, so install the app again after the merge.

### 2. Supabase, Authentication, URL Configuration

- Site URL: `https://bytesized-alpha.vercel.app`
- Redirect URLs: `https://bytesized-alpha.vercel.app/**`, `https://*-modus7861.vercel.app/**` and `bytesized://**`

### 3. A mail service and a domain

Supabase's own mail service reaches only members of the Supabase organization, sends two emails an hour, and does not let free projects made since June 3, 2026 change the emails. So the ByteSized emails need a mail service of your own, such as Resend, Brevo or Postmark, and a domain you own. A `vercel.app` address cannot send mail.

1. Add the domain at the mail service. A subdomain such as `mail.yourdomain.com` keeps its reputation separate.
2. Add the DNS records it shows you:
   - **SPF**, a TXT record that lists who may send for the domain. One SPF record per name. If there is one already, add to it.
   - **DKIM**, one or more records with a public key. The mail service signs every email with the other half.
   - **DMARC**, a TXT record at `_dmarc.yourdomain.com`. Start with `v=DMARC1; p=none; rua=mailto:you@yourdomain.com`. After two quiet weeks change `p=none` to `p=quarantine`.
3. Turn off click and open tracking at the mail service. It rewrites links, which breaks sign-in and looks like spam.
4. In Supabase, Authentication, Emails, SMTP Settings, turn on custom SMTP and fill in the host, port, user and password from the mail service. Sender name `ByteSized`, sender address `hello@mail.yourdomain.com`. The password goes in the dashboard only, never in this repository.
5. Send yourself one, open it in Gmail, choose Show original, and check that SPF, DKIM and DMARC all say PASS.

### 4. The emails

In Supabase, Authentication, Emails, Templates, paste each file and its subject:

| Template | Subject | File |
| --- | --- | --- |
| Confirm signup | Confirm your email for ByteSized | `supabase/templates/confirmation.html` |
| Magic link | Your ByteSized sign-in link | `supabase/templates/magic_link.html` |
| Reset password | Reset your ByteSized password | `supabase/templates/recovery.html` |
| Change email address | Confirm your new email for ByteSized | `supabase/templates/email_change.html` |

Keep Email OTP Expiration at 3600 seconds. The emails say one hour. Each file has a plain text twin next to it. Supabase takes only the HTML. The twin is for a mail service that sends both.

To change the words, edit `scripts/emails.mjs` and run `npm run emails`.

### 5. Before the first store release

- Add the fingerprint of the EAS keystore (`npx eas-cli credentials -p android`, SHA-256) to `androidCerts` in `config/public.json`. With Play App Signing, add the one from Play Console too.
- Remove `testApk` from the same list. It is the standard key every React Native test build is signed with, so anybody has it.
- For iPhone, put the Apple team id in `appleTeamId`. The site then publishes its file for Apple and the app asks to open its links.

## Forgot password

1. Forgot password? on the log-in page opens `/forgot-password`. It asks Supabase for a link and says the same whether or not the account exists. A new email can be asked for after 60 seconds.
2. The link comes back to `bytesized://reset-password` in the app, or `/reset-password` on the website. This works because of the Redirect URLs in step 2 above. `bytesized://**` has to be there exactly like that.
3. `mobile/src/app/+native-intent.tsx` receives every address the app is opened with, whether it was closed or already open. It stands in for `Linking.getInitialURL()` and the `url` event, which expo-router reads itself. A `code`, a `token_hash` and an `access_token` are all accepted, and removed from the address first.
4. From then on only Set a new password opens, also after the app was closed halfway (`packages/shared/app/resetting.ts`). Cancel signs out.
5. After saving, the learner can sign out every other device (`scope: "others"`).

A link asked for in the app only works on the phone that asked, because the app keeps the second half of the key (PKCE). The email templates in step 4 lift that limit: their links work on any device. A link that was used, ran out, or was opened by a mail scanner first shows This link no longer works, with a button for a new one.

Until step 3 is done, Supabase sends these emails only to members of the Supabase organization, two an hour.

## If the link opens a browser

Android decides when the app is installed. On the phone open Settings, Apps, ByteSized, Set as default, and see that Open supported links is on and `bytesized-alpha.vercel.app` is listed. If it is not, reinstall after the merge. Until then the page's Open the ByteSized app button does the same job.

## When the link opens the wrong page

The link confirms the email on the server before it redirects. If the Site URL is not set, the redirect goes to `localhost:3000`, which opens nothing. The sign-up page covers this: while it waits it asks every five seconds, and again on return, whether the email is confirmed, then signs in with what was typed there. Tapping Sign up again with the same password also signs in. This is a safety net. The link itself can only open ByteSized once the Site URL and redirect URLs are set.
