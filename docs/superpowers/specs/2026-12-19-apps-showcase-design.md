# Apps Showcase + Gated APK Download — Design

Date: 2026-12-19 · Status: draft for approval · Host: Vercel (confirmed) · Project: `web-apps/portfolio` (Next.js 16.2, React 19, Tailwind 4, framer-motion)

## 1. Intent

Put Deepakraj's own apps and websites first on the portfolio, in a modern, attractive way, so that three kinds of visitors find what they came for:

- **Non-technical users** want to try or download the apps.
- **Recruiters** want to see shipped products and product thinking.
- **Developers** want to see how each product is built and its source.

Downloadable builds (APKs for SynCatch, GroupTrace, KnightScope, OmniDot and Gallery, plus SynCatch desktop builds) are given only to visitors who leave their name and verify their email. **Why:** to stop files being freely shared. Within the portfolio, that means a download link must never be public, copyable or permanent.

## 2. Goals, non-goals, anti-goals

**Goals**
- A new **Apps** section, placed directly after the Hero, in a **Bento grid** layout.
- Each tile shows the product name, a one-line pitch, a platform tag, a "Live" badge when there's a live URL, and a faint **product-specific watermark** icon.
- Clicking a tile expands it (framer-motion shared-layout animation) into a **detail popup** with a screenshot and three parts: **Why it exists**, **How it works** and **Get it**. Each part has a small icon (lightbulb, gears, download arrow), with no numbering.
- "Get it" holds whichever of these apply: **Open live app**, **Get Android APK** (gated), **Source code**. The tech stack appears as a small line.
- Gated APK flow, inside the popup: name + email → 6-digit code emailed → code entered → download button shown, plus a 24-hour download link emailed as a backup.

**Non-goals**
- No changes to SynCatch or any other product's code. Stopping the *file* from being forwarded after download is out of scope. This was acknowledged in discussion: the portfolio controls the download, not the file.
- No changes to GitHub repo visibility (deferred by the user). The design must keep working when repos go private later.
- No changes to the existing sections (Journey, Skills, HowIWork, Certifications, Contact). Client and internal KritiLabs projects stay where they are and do **not** appear in the Apps section.
- No admin dashboard or visitor list UI.

**Anti-goals (failure even if it "works")**
- The GitHub release URL, or any permanent download URL, is visible in the page, the HTML or the network response before verification.
- The section looks templated or generic. It must feel premium and in keeping with the site's indigo/zinc design.
- Non-technical visitors get lost in the download flow (too many steps, or having to leave the site before they can download).

## 3. Products in the Apps section (15, all chosen by the user)

New data file `data/apps.ts` is the source of truth for the section. Text for products already in `data/githubProjects.ts` is reused. For the others, it comes from each repo's README and description. Own projects only. `MissionControl` is the same product as SynCatch and is not listed twice. Projects that exist only locally (DeepWork, LifeHub, Sprint, WakeMeThere, SquadPin, Kathai, DevFlow) are left out until they're published.

| Product | Category chip | Live | Download (gated) | Repo | Watermark |
|---|---|---|---|---|---|
| **SynCatch** (flagship) | Desktop, Mobile | syncatch.vercel.app | Android APK, Linux .deb, Windows .exe | SynCatch (public) | hourglass |
| **Thodari** (flagship; repo GroupTrace) | Mobile, Web | group-trace.vercel.app | Android APK | GroupTrace (public) | map pin / route |
| **KnightScope** (flagship) | Mobile, Web | knightscope-delta.vercel.app | Android APK | knightscope (private) | chess knight |
| CareerCommit | Web, AI | career-commit-dun.vercel.app | — | CareerCommit (public) | git branch / document |
| SpecArc (repo Vellarc) | Web, AI | vellarc.vercel.app | — | Vellarc (public) | blueprint / arc |
| Thunai | Web, AI | web-three-nu-14.vercel.app | — | Thunai (public) | hands / heart |
| Anchor | Web, AI | anchor-recovery-seven.vercel.app | — | anchor-recovery (public) | anchor |
| OmniDot | Mobile | — | Android APK | OmniDot (public) | dot / bolt |
| Gallery | Mobile | — | Android APK | gallery (private) | image + lock |
| Bro | Desktop, AI | — | — | Bro (public) | microphone |
| Stash | Desktop | — | — | stash (public) | clipboard |
| TrustLens AI | AI | — | — | TrustLens-AI- (public) | magnifier/check |
| FastMCP | AI | — | — | FastMCP (public) | plug / network |
| NYC Taxi ETL | Data | — | — | nyc-taxi-etl-pipeline (public) | taxi |
| SoundCraft Studio (repo SoundTrack) | Desktop | — | — | SoundTrack (public) | waveform |

- **Filter chips** above the grid: All · Mobile · Web · Desktop · AI. Data products (NYC Taxi ETL) show under All and AI/Data; the builder may add a "Data" chip. Filtering animates the tiles (framer-motion layout).
- The three flagships get large Bento tiles, and the rest get standard or wide tiles. "Source code" is shown only for **public** repos. Private repos (KnightScope, Gallery) show no source link.
- Each downloadable product can have several builds (SynCatch has three). "Get it" lists one button per build, and every build goes through the same email-code gate. **One verification unlocks all builds of that product**, and the 3-download limit counts across them.
- An empty "+ next product" tile is **not** shown on the live site. It only appeared in the mockup.

## 3a. Names and logos (user request: use current names and real logos)

- Display names are each app's **current** name from its repo (README, app manifest or Android `app_name`), not the folder or repo name. That means **Thodari** (not GroupTrace), **SpecArc** (not Vellarc) and **SoundCraft Studio** (not SoundTrack).
- Each tile and popup shows the product's **real logo**, copied from its repo. These were found for SynCatch, Thodari, KnightScope, SpecArc, Anchor, OmniDot and Gallery (Android vector icons converted to SVG), and possibly CareerCommit (to be checked: it may be a stock template icon). Products with no logo get a clean badge built from their watermark icon, never an invented logo.
- The watermark stays on every tile and popup. Each product gets an accent colour taken from its logo, which tints its tile's glow and watermark.

## 4. Constraints (verified)

- All builds are GitHub Release assets. The SynCatch APK is 157 MB, too large to stream through a Vercel function, so the download endpoint **redirects** after checking the token.
- **KnightScope and Gallery are private repos today**, so the server needs `GITHUB_TOKEN` (fine-grained, read-only Contents on the 5 download repos) from day one. For every download, the server asks the GitHub API for the release asset and redirects to GitHub's short-lived signed URL. The same path works for public repos and keeps working when other repos go private.
- Releases change version (SynCatch went from v0.7.9 to v0.7.10 during this design). Each build is configured as `{repo, assetNamePattern}` (e.g. `*.apk`, `*_amd64.deb`, `*-setup.exe`), and the **latest** release is resolved at request time. The builder may cache this for a few minutes.
- SynCatch and Anchor send `frame-ancestors 'none'` / `X-Frame-Options`, so they can't be embedded. The other live sites weren't checked. The popup uses **static screenshots** stored in `public/` for every product.
- The site currently has no server code, env vars or database. This adds Next.js route handlers and secrets.
- `AGENTS.md`: Next.js 16 has breaking changes. The builder must read `node_modules/next/dist/docs/` for route handlers, env vars and runtime before writing server code.

## 5. Approaches considered

**Download link limit:** user chose **3 downloads within 24 hours**. That covers failed mobile downloads, and a forwarded link is used up quickly. Unlimited-for-24h was rejected because the link stays shareable all day; one-time was rejected because a broken 157 MB download would mean starting over.

**Download gate**
1. **Portfolio API + email code + Upstash Redis — chosen by the user.** It's fast, has a free tier and lives inside the portfolio.
2. Supabase auth — rejected by the user as too slow.
3. Cloudflare Workers + D1 — works, but it's a separate deployment.
4. A no-code tool (e.g. Gumroad) — off-site and off-brand.
5. In-app licence/login in SynCatch — the only way to block forwarded APKs. The user rejected it: portfolio only.

**Layout**
- **Bento grid with cursor spotlight — chosen.** Flip cards: the back is too small for the content. Scroll story with device stage: the most work, and it needs real device screenshots.
- Details in a **popup** rather than inline, as the user asked.

**Section labels:** "Why it exists / How it works / Get it" (the clear, professional set). This was Claude's pick, approved by the user.

## 6. Download flow (server)

Route handlers under `app/api/download/`:

1. `POST /api/download/request` `{ productId, name, email }` (codes and tokens are per product)
   - Validate the input and check the product has a download.
   - Rate limit: at most 3 code requests per email per hour and 10 per IP per hour (Redis counters).
   - Generate a 6-digit code and store it in Redis, keyed by email + product, with a 10-minute TTL and a counter of failed attempts.
   - Email the code to the visitor.
2. `POST /api/download/verify` `{ productId, email, code }`
   - Allow at most 5 wrong attempts, then the code is burned.
   - On success: delete the code and create a **download token**, an HMAC-signed `{tokenId, productId, email, exp: now+24h}` (secret in env), and store `dl:{tokenId}` in Redis with value `3` (remaining downloads) and a 24h TTL. The on-page button and the emailed link use the **same token**, so they share the 3 downloads. Return it to the page, which shows the Download button. Email the visitor a link `/api/download/file?token=…`. Email the owner a notification (name, email, product, time).
3. `GET /api/download/file?token=…`
   - Verify the signature and expiry, then atomically decrement `dl:{tokenId}` (Redis `DECR`). If the result is below 0, reject with "This link has been used up". Otherwise redirect (302) to the asset URL kept on the server. That's GitHub's short-lived signed URL for the requested build, resolved with `GITHUB_TOKEN` (§4).
   - An invalid, expired or used-up token gets a friendly page that says "This link has expired" (or "used up"), with a button back to the Apps section.

The asset URL lives only in server-side config. It's never sent to the client.

**Secrets (env):** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `DOWNLOAD_TOKEN_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `OWNER_NOTIFY_EMAIL`, `GITHUB_TOKEN`.

**New dependencies:** `@upstash/redis`, `nodemailer` (+ types).

## 7. Claude's calls (correct any of these)

- Download routes use the Node.js runtime on Vercel, which the user confirmed as the host.
- The download is shown immediately after verification **and** emailed, so non-technical visitors don't have to go back to their inbox a second time.
- **Gmail SMTP with an app password**: free, no domain needed. Gmail allows about 500 emails a day, which is plenty here.
- Code TTL is 10 min, link TTL is 24 h, and the rate limits are as in §6.
- Visitor details are not stored long-term. The owner's notification email is the record.
- A returning visitor goes through name, email and code again each time. There's no cookie or "remember me". The flow takes about a minute, and this keeps the no-storage rule.
- Setup of external services is part of the plan. The plan includes a setup checklist for the owner: create the Upstash database, create the Gmail app password, and set env vars on the host. Until those exist, the build is verified locally with real Upstash/Gmail credentials in `.env.local`, which is gitignored. Email sending sits behind one small function so it can be stubbed in tests.
- The Journey section's GitHub-project entries stay as they are, even though the same products also appear in Apps ("keep the rest").
- Screenshots: captured from the live sites for the 7 products with live URLs. For the other 8, the user supplies images, or the popup shows a styled watermark panel instead of a screenshot.
- Product names and one-line pitches for the 10 products not in `githubProjects.ts` come from their GitHub descriptions/READMEs. The user reviews the copy before launch.
- The navbar gets an "Apps" link.
- Accessibility: the popup traps focus and closes with Esc. Tiles are keyboard-focusable. Animations respect `prefers-reduced-motion`. Light and dark themes are both supported.

## 8. Left to the builder

- Exact Bento tile sizes per breakpoint, and the icon choice (lucide-react is already installed).
- The email HTML templates.
- Copy edits to the pitch, "Why it exists" and "How it works" text, derived from the existing `problem` / `approach` / `solution` fields.

## 9. Success criteria

- The Apps section is the first thing below the Hero, on desktop and on mobile.
- No permanent download URL can be found in the client bundle or the network traffic before verification.
- The end-to-end flow works on the deployed site: request → code email → verify → download, plus the emailed link. The 4th download attempt on a token is rejected. An expired or tampered token is rejected.
- Lighthouse accessibility for the section is at least 95. No layout shift when the popup opens.

## 10. Costs

Everything runs on free tiers: Vercel Hobby, Upstash free (10k commands/day; each download uses about 10), Gmail. The one-time cost is build effort only.
