# Apps downloads: owner setup checklist

The gated download (email code, then 3 downloads per 24h link) needs three external accounts, seven required secrets, plus `SITE_URL` (eight env vars in all). Do the steps in order. Never commit `.env.local` (it is gitignored; keep it that way).

| Env var | Comes from |
|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Step 1 |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Step 2 |
| `OWNER_NOTIFY_EMAIL` | Your inbox for "someone downloaded" alerts (can equal `GMAIL_USER`) |
| `GITHUB_TOKEN` | Step 3 |
| `DOWNLOAD_TOKEN_SECRET` | Step 4 (must be at least 32 characters) |
| `SITE_URL` | Step 5 (production URL, used in emailed links) |

## 1. Upstash Redis (stores codes, rate limits, download counters)

1. Sign up or log in to the Upstash console.
2. Create a Redis database. Free plan is fine. Region: pick the Upstash region closest to where your Vercel functions run, because every download request makes several Redis calls. Vercel's default function region is Washington, D.C. (`iad1`), so choose US East (`us-east-1`) unless you change it. Alternatively, pin the function region to match the database (Vercel, Settings, Functions, Function Region); for example, if you pin functions to Mumbai (`bom1`), choose Mumbai (`ap-south-1`) here.
3. Open the database, find the REST API section.
4. Copy the REST URL into `UPSTASH_REDIS_REST_URL` and the REST token into `UPSTASH_REDIS_REST_TOKEN`. Use the read/write token, not the read-only one.

Free-tier note: it has a daily command cap and a data-size cap. This feature uses a handful of commands per request or download, so it is ample for a portfolio. If the cap is hit, requests fail and the UI shows a generic error; check usage in the Upstash dashboard.

## 2. Gmail App Password (sends codes, links and owner alerts)

1. In your Google Account, Security, turn on 2-Step Verification. App Passwords do not exist without it.
2. Still under Security, search for "App passwords", create one (name it e.g. "portfolio downloads").
3. Copy the 16-character password. Put it in `GMAIL_APP_PASSWORD` (spaces are harmless, but remove them if you like).
4. `GMAIL_USER` is the full Gmail address that created it. Set `OWNER_NOTIFY_EMAIL` to where you want alerts.

Limit note: a personal Gmail account allows roughly 500 sent emails per day. Each download is 3 emails (code, link, owner alert), so about 160 downloads per day at most. Exceeding it makes sends fail, which shows as `email_failed`. If you use Google Workspace, the limit is higher.

## 3. GitHub fine-grained token (lets the server fetch private release assets)

1. GitHub, Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token.
2. Resource owner: `deepakraaaj`.
3. Repository access: Only select repositories, choose exactly: SynCatch, Thodari, knightscope, OmniDot, gallery.
4. Permissions, Repository permissions: Contents = Read-only. Leave everything else at No access.
5. Set an expiry (GitHub caps it; pick the longest you are comfortable with) and add a calendar reminder a week before it. When it expires, downloads start returning the 503 page.
6. Copy the token (shown once) into `GITHUB_TOKEN`.

Each repo needs a published release with a matching asset: SynCatch (`arm64-release.apk`, `_amd64.deb`, `-setup.exe`), Thodari (`Thodari-v*.apk`), knightscope, OmniDot, gallery (`.apk`). The exact patterns are in `lib/download/builds.ts`.

## 4. Token signing secret

```bash
openssl rand -base64 32
```

Put the output in `DOWNLOAD_TOKEN_SECRET` (44 characters, passes the 32-character minimum). Changing it later invalidates every issued link.

## 5. Set the values

Local, for testing:

1. Create `.env.local` in the repo root with all eight vars from `.env.example` (the seven required ones plus `SITE_URL`).
2. `npm run dev`, open http://localhost:3000.
3. Local `SITE_URL=http://localhost:3000` so emailed links point at your dev server. Without `SITE_URL` locally, the code has no fallback and every endpoint returns `server_misconfigured`.

Production:

1. Vercel, your project, Settings, Environment Variables.
2. Add the seven required vars plus `SITE_URL` for the Production environment. `SITE_URL` is your live URL, e.g. `https://yourdomain.com` (no trailing slash needed).
3. If `SITE_URL` is unset, the code falls back to `https://$VERCEL_PROJECT_PRODUCTION_URL`, which is the `*.vercel.app` domain, not a custom domain. Set `SITE_URL` explicitly if you use a custom domain.

## 6. Redeploy

Env var changes only apply to new deployments. In Vercel, Deployments, open the latest, Redeploy (or push a commit). Config is read once per server instance, so a stale instance after a change is another reason to redeploy.

## 7. Verify it works (do this on the live site)

1. Open the site, go to Apps, pick Thodari, Get it, Android APK. Enter your name and your email.
   Expected: a 6-digit code email arrives within a minute.
2. Enter a wrong code once. Expected: "That code isn't right."
3. Enter the correct code. Expected: "Verified. Your download is ready." with a download button for each build. Nothing starts on its own: click Android APK and the download starts (download 1 of 3).
4. Check your inbox. Expected: a "your download link" email, and the owner alert at `OWNER_NOTIFY_EMAIL`.
5. Click the emailed link. Expected: it opens `/download` and the APK downloads again (download 2 of 3).
6. Download a third time, then a fourth time. Expected: the fourth goes to the "All 3 downloads used" page.
7. Leak check: View Source, and open DevTools, Network. Expected: no GitHub release or asset URL (`/releases/`, `api.github.com`, `githubusercontent.com`) appears anywhere. Public "Source code" links to `github.com/deepakraaaj/...` repo pages are expected and fine. The only download URL is `/api/download/file?token=...`, which answers 302. The GitHub URL appears only as the 302 `Location`, never in HTML or JSON.
8. Repeat for one SynCatch build (Linux or Windows) if you published those.

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| "Something went wrong" and API returns `server_misconfigured` (500) | A required env var is empty or missing, `DOWNLOAD_TOKEN_SECRET` is under 32 chars, or neither `SITE_URL` nor Vercel's production URL is available | Check all 8 vars in the right environment, then redeploy. Server logs say "server misconfigured" without naming the var. |
| "Too many requests. Try again in an hour." (`rate_limited`, 429) | More than 3 code requests per email per hour, 10 code requests per IP per hour, or 20 code checks per IP per hour | Wait an hour, or delete the rate-limit keys in the Upstash Data Browser when testing. |
| "Couldn't send the email. Please try again." (`email_failed`, 502) | Gmail rejected the send: wrong or revoked App Password, 2-Step Verification off, wrong `GMAIL_USER`, or the daily send limit reached | Recreate the App Password, check the Vercel function logs for "code email failed", retry next day if over limit. |
| "That code isn't right." (`wrong`) | Typo | Retry. 5 wrong attempts per code allowed. |
| "Too many wrong tries" (`locked`) | 5 wrong attempts | Request a new code. |
| "Code expired" (`expired`) | Over 10 minutes, or the code was already used | Request a new code. |
| "Download temporarily unavailable" (503 page) | GitHub fetch failed: token expired or revoked, token lacks one of the repos or Contents read, no release or no matching asset name, or GitHub rate limiting | Check the token and its expiry, repo list, and that the release asset matches the pattern in `lib/download/builds.ts`. The attempt is refunded, so the user keeps their download. |
| "All 3 downloads used" page | The link's 3 downloads (shared by the on-page button and the emailed link) are spent | Expected behavior. The user requests a new code. |
| "This link has expired" page | The link is older than 24 hours or the token is invalid (for example `DOWNLOAD_TOKEN_SECRET` changed) | Request a new code. |
| Link email or owner alert missing but download works | Those sends fail silently on purpose (logged only) | Check Vercel logs for "link email failed" or "owner email failed", and your spam folder. |
