# Apps Showcase + Gated Downloads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an "Apps" Bento-grid section (15 own products, filter chips, detail popup) right after the Hero. Downloads are gated by an email code and give 3 downloads per 24-hour link.

**Architecture:** Product data lives in `data/apps.ts`. Server logic is split into small pure modules under `lib/download/` (token, store, github, mailer). Each module talks to Redis, GitHub and SMTP through an injected dependency, so tests run on in-memory fakes. Three Next.js route handlers under `app/api/download/` connect them. The UI is client components under `components/sections/apps/`.

**Tech Stack:** Next.js 16.2 (App Router route handlers, Web `Request`/`Response`), React 19, Tailwind 4, framer-motion 12, lucide-react, `@upstash/redis`, `nodemailer`, Vitest (new, dev only).

**Spec:** `docs/superpowers/specs/2026-12-19-apps-showcase-design.md`

## Global Constraints

- Read `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` and `.../03-api-reference/03-file-conventions/route.md` before writing any route handler (AGENTS.md: Next 16 has breaking changes).
- Route handlers use the Node.js runtime: `export const runtime = "nodejs"`.
- Code TTL **10 minutes**. Max **5** wrong attempts per code. Download token TTL **24 hours**. **3** downloads per token, shared by the on-page button and the emailed link.
- Rate limits: **3** code requests per email per hour, **10** per IP per hour.
- Emails are normalised with `trim().toLowerCase()` before every key, comparison and send.
- No GitHub asset URL, release URL or repo path for private repos ever goes into the client bundle or any API JSON response. Only `/api/download/file?token=…` is exposed.
- Section labels, exactly: **"Why it exists"**, **"How it works"**, **"Get it"**, with lucide icons `Lightbulb`, `Cog`, `Download`. No numbering.
- Section order in `app/page.tsx`: Hero → **Apps** → Journey → (rest unchanged).
- Colours follow the existing site: indigo accent (`indigo-600` / `dark:indigo-400`), zinc neutrals, light and dark themes.
- All animation respects `prefers-reduced-motion` (`useReducedMotion` from framer-motion).
- Secrets only from env: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `DOWNLOAD_TOKEN_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `OWNER_NOTIFY_EMAIL`, `GITHUB_TOKEN`.
- Don't commit `.env*` (already gitignored). Don't touch the Journey, Skills, HowIWork, Certifications or Contact sections.

## Review Focus

1. **The same email typed in different case or with spaces** (`You@Gmail.com `) must reach the same code and rate-limit keys. Test in Task 3.
2. **No matching asset, or GitHub API down/rate-limited**, must show a friendly "Download temporarily unavailable" page (HTTP 503) that leaks no URL, and must **not** use up one of the 3 downloads. Tests in Task 4 and Task 6.
3. **Gmail send failure** on code request must return an error to the UI ("Couldn't send the email, try again"), not pretend success. Test in Task 6.
4. **A code reused after a successful verify** must be rejected, because the code is deleted on success. Test in Task 3.
5. **Double-clicking Download, or two tabs at once,** must never allow more than 3 downloads. The atomic `DECR` handles this, tested with parallel calls in Task 3.

---

### Task 1: Product catalog + test tooling

**Files:**
- Create: `data/apps.ts`, `vitest.config.ts`, `tests/apps.test.ts`
- Modify: `package.json` (add `vitest` devDependency, script `"test": "vitest run"`)

**Interfaces:**
- Produces:
```ts
export type AppCategory = "Mobile" | "Web" | "Desktop" | "AI";
export type WatermarkIcon = "hourglass" | "route" | "knight" | "branch" | "blueprint" | "heart" | "anchor" | "bolt" | "imageLock" | "mic" | "clipboard" | "lens" | "plug" | "taxi" | "wave";
export interface AppBuild { id: string; label: string; owner: string; repo: string; asset: RegExp } // server-only use
export interface AppProduct {
  id: string; name: string; pitch: string; tag: string;
  categories: AppCategory[]; flagship: boolean; watermark: WatermarkIcon;
  live?: string; source?: string;            // source only for public repos
  screenshot?: string;                        // "/apps/<id>.png"
  logo?: string;                              // "/apps/logos/<id>.svg|png" — real logo from the repo
  accent: string;                             // hex brand colour sampled from the logo (fallback indigo #6366f1)
  why: string; how: string[]; stack: string[];
  builds?: { id: string; label: string }[];   // client-safe build list
}
export const apps: AppProduct[];
export function filterApps(list: AppProduct[], chip: "All" | AppCategory): AppProduct[];
```
- Also create `lib/download/builds.ts` (server-only; first line `import "server-only";`, and add the `server-only` package) with `export const builds: Record<string /*productId*/, AppBuild[]>`. This keeps repo and asset info out of `data/apps.ts`, which client code imports.

Builds (owner `deepakraaaj`):

| productId | build id | label | repo | asset regex |
|---|---|---|---|---|
| syncatch | android | Android APK | SynCatch | `/\.apk$/` |
| syncatch | linux | Linux (.deb) | SynCatch | `/_amd64\.deb$/` |
| syncatch | windows | Windows (.exe) | SynCatch | `/-setup\.exe$/` |
| thodari | android | Android APK | GroupTrace | `/^Thodari-v.*\.apk$/` |
| knightscope | android | Android APK | knightscope | `/\.apk$/` |
| omnidot | android | Android APK | OmniDot | `/\.apk$/` |
| gallery | android | Android APK | gallery | `/\.apk$/` |

**Display names (current names, checked in each repo; spec §3a):** SynCatch, Thodari (repo GroupTrace), KnightScope, CareerCommit, SpecArc (repo Vellarc), Thunai, Anchor, OmniDot, Gallery, Bro, Stash, TrustLens AI, FastMCP, SoundCraft Studio (repo SoundTrack), NYC Taxi ETL.

Products, in grid order: syncatch, thodari, knightscope (all `flagship: true`), then careercommit, specarc, thunai, anchor, omnidot, gallery, bro, stash, trustlens, fastmcp, nyctaxi, soundcraft. Categories, live URLs and watermarks are as in spec §3. `source` is set for every product except knightscope and gallery. Text for products already in `data/githubProjects.ts` is adapted from their `headline`/`problem`/`approach`/`solution`. For the rest, write it from the repo description (`gh repo view deepakraaaj/<repo>`) and README, and mark it `// COPY: needs owner review`.

- [ ] **Step 1: Install Vitest.** `npm i -D vitest` and `npm i server-only`. Add the `test` script. `vitest.config.ts` sets `resolve.alias` `@` → project root and `test.environment: "node"`.
- [ ] **Step 2: Write the failing tests** in `tests/apps.test.ts`:
```ts
expect(apps).toHaveLength(15);
expect(apps.filter(a => a.flagship).map(a => a.id)).toEqual(["syncatch","thodari","knightscope"]);
expect(apps.find(a => a.id==="thodari")!.name).toBe("Thodari");
expect(apps.find(a => a.id==="soundcraft")!.name).toBe("SoundCraft Studio");
expect(apps.find(a => a.id==="specarc")!.name).toBe("SpecArc");
expect(apps.every(a => /^#[0-9a-f]{6}$/i.test(a.accent))).toBe(true);
expect(new Set(apps.map(a => a.id)).size).toBe(15);
expect(apps.find(a => a.id==="knightscope")!.source).toBeUndefined();
expect(apps.find(a => a.id==="gallery")!.source).toBeUndefined();
expect(apps.filter(a => a.builds?.length).map(a=>a.id).sort()).toEqual(["gallery","thodari","knightscope","omnidot","syncatch"]);
expect(JSON.stringify(apps)).not.toMatch(/github\.com\/deepakraaaj\/(knightscope|gallery)|releases/);
expect(filterApps(apps,"Mobile").every(a => a.categories.includes("Mobile"))).toBe(true);
expect(filterApps(apps,"All")).toHaveLength(15);
// builds.ts and apps.ts agree
for (const a of apps) expect((a.builds??[]).map(b=>b.id)).toEqual((builds[a.id]??[]).map(b=>b.id));
```
(Tests that import `builds.ts` need `vi.mock("server-only", () => ({}))`.)
- [ ] **Step 3: Run** `npm test`. Expected: FAIL (modules missing).
- [ ] **Step 4: Implement** `data/apps.ts` and `lib/download/builds.ts`.
- [ ] **Step 5: Run** `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(apps): add product catalog and vitest`

---

### Task 2: Signed download token

**Files:** Create `lib/download/token.ts`, `tests/download/token.test.ts`

**Interfaces:**
- Produces:
```ts
export interface TokenPayload { tid: string; pid: string; em: string; exp: number } // exp = epoch ms
export function createToken(p: Omit<TokenPayload,"exp">, secret: string, now?: number): { token: string; payload: TokenPayload };
export function verifyToken(token: string, secret: string, now?: number): TokenPayload | null;
```
Format: `base64url(JSON payload) + "." + base64url(HMAC-SHA256(payloadPart, secret))`, using `node:crypto`. `exp = now + 24*60*60*1000`. Compare with `timingSafeEqual`.

- [ ] **Step 1: Failing tests:** a round trip returns the payload; flipping one character of the payload part → `null`; flipping the signature → `null`; a different secret → `null`; `now = exp + 1` → `null`; `now = exp - 1` → payload; garbage strings (`""`, `"a.b.c"`, `"abc"`) → `null` without throwing.
- [ ] **Step 2: Run** `npx vitest run tests/download/token.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(download): add signed download token`

---

### Task 3: Code, rate-limit and allowance store

**Files:** Create `lib/download/store.ts`, `tests/download/store.test.ts`, `tests/fakes/memoryKv.ts`

**Interfaces:**
- Produces:
```ts
export interface KV {             // subset satisfied by @upstash/redis Redis
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex: number }): Promise<unknown>;
  del(key: string): Promise<unknown>;
  incr(key: string): Promise<number>;
  decr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}
export const normEmail: (e: string) => string;
export function allowRequest(kv: KV, email: string, ip: string): Promise<boolean>;      // rl:email:{em} ≤3/h, rl:ip:{ip} ≤10/h
export function issueCode(kv: KV, pid: string, email: string, name: string): Promise<string>; // 6 digits, code:{pid}:{em}, TTL 600, resets tries
export type CheckResult = { ok: true; name: string } | { ok: false; reason: "wrong" | "expired" | "locked" };
export function checkCode(kv: KV, pid: string, email: string, code: string): Promise<CheckResult>; // tries:{pid}:{em}; 5th wrong → delete code, "locked"; success deletes code
export function grantDownloads(kv: KV, tid: string): Promise<void>;   // dl:{tid}=3, TTL 86400
export function consumeDownload(kv: KV, tid: string): Promise<boolean>; // DECR; true iff result >= 0
export function refundDownload(kv: KV, tid: string): Promise<void>;   // INCR, used when GitHub fails
```
Codes come from `crypto.randomInt(0, 1_000_000)`, zero-padded to 6 digits. `memoryKv.ts` implements `KV` with a `Map` and a TTL clock that can be moved forward in tests (`advance(ms)`).

- [ ] **Step 1: Failing tests:**
  - `allowRequest`: the 4th call for the same email within an hour → false; `" A@B.com"` and `"a@b.com"` count together; the 11th call from one IP with different emails → false; it allows again after advancing 3601 s.
  - `issueCode` returns `/^\d{6}$/`, and `checkCode` with it → `{ok:true,name}`; a second `checkCode` with the same code → `{ok:false,reason:"expired"}`.
  - `checkCode` for an email with different case → ok.
  - 4 wrong → `"wrong"`; the 5th wrong → `"locked"`; then the correct code → `"expired"`.
  - After advancing 601 s → `"expired"`.
  - `grantDownloads` then 3× `consumeDownload` → true; the 4th → false. `Promise.all` of 5 parallel consumes → exactly 3 true.
  - `consumeDownload` on an unknown tid → false.
  - After `refundDownload`, one more consume → true.
- [ ] **Step 2: Run** `npx vitest run tests/download/store.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Rate-limit keys: `incr`, then on result 1 call `expire(key, 3600)`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(download): add code, rate-limit and download allowance store`

---

### Task 4: GitHub asset resolver

**Files:** Create `lib/download/github.ts`, `tests/download/github.test.ts`

**Interfaces:**
- Consumes: `AppBuild` (Task 1).
- Produces:
```ts
export class AssetUnavailable extends Error {}
export function resolveAssetUrl(build: AppBuild, token: string, fetchFn?: typeof fetch): Promise<string>;
```
Algorithm:
1. `GET https://api.github.com/repos/{owner}/{repo}/releases/latest` with headers `Authorization: Bearer {token}`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`. Pick the first `assets[]` whose `name` matches `build.asset`.
2. `GET https://api.github.com/repos/{owner}/{repo}/releases/assets/{id}` with `Accept: application/octet-stream`, `redirect: "manual"`, and return the `Location` header of the 302.
3. Any non-OK status, no matching asset, or missing `Location` → throw `AssetUnavailable`. Cache step 1 per repo in a module-level `Map` for 5 minutes. Step 2 is never cached, because the signed URLs are short-lived.

- [ ] **Step 1: Failing tests** with a fake `fetchFn`:
  - A release with `[app.aab, app-universal-release.apk]` and regex `/\.apk$/` → requests asset id of the `.apk` and returns `"https://signed.example/x"` from `Location`.
  - GroupTrace assets `[Thodari-v0.1.2.apk, Thodari.apk]` with `/^Thodari-v.*\.apk$/` → picks `Thodari-v0.1.2.apk`.
  - KnightScope `[KnightScope-1.0.3.apk, KnightScope-1.0.3.apk.sha256]` → picks the `.apk`.
  - A 404 on latest → `AssetUnavailable`. A 403 (rate limit) → `AssetUnavailable`. No match → `AssetUnavailable`. A 302 without Location → `AssetUnavailable`.
  - The Authorization header is sent on both requests.
- [ ] **Step 2: Run** `npx vitest run tests/download/github.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Export `__clearCache()` for tests.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(download): resolve latest release asset to signed URL`

---

### Task 5: Mailer

**Files:** Create `lib/download/mailer.ts`, `tests/download/mailer.test.ts`; add `nodemailer`, `@types/nodemailer`.

**Interfaces:**
- Produces:
```ts
export interface SendFn { (msg: { to: string; subject: string; text: string; html: string }): Promise<void> }
export function gmailSend(user: string, appPassword: string): SendFn;   // nodemailer createTransport({ service: "gmail", auth })
export function codeEmail(name: string, productName: string, code: string): { subject: string; text: string; html: string };
export function linkEmail(name: string, productName: string, link: string): { subject: string; text: string; html: string };
export function ownerEmail(v: { name: string; email: string; productName: string; at: Date }): { subject: string; text: string; html: string };
```
Exact subjects: `Your ${productName} download code: ${code}`, `Your ${productName} download link`, `New download: ${productName} by ${name}`. The link email states: "This link works for 3 downloads within 24 hours." The code email states: "The code expires in 10 minutes." HTML is simple inline-styled markup with an indigo button. Escape `name` in the HTML.

- [ ] **Step 1: Failing tests:** the code email contains the code in the subject and the body, plus "10 minutes". The link email contains the link and "3 downloads within 24 hours". The owner email contains name, email and product. A `name` of `<script>x</script>` appears escaped in `html`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(download): add email templates and gmail sender`

---

### Task 6: Download API routes

**Files:**
- Create: `lib/download/deps.ts`, `app/api/download/request/route.ts`, `app/api/download/verify/route.ts`, `app/api/download/file/route.ts`, `tests/download/routes.test.ts`, `.env.example`
- Add dependency: `@upstash/redis`

**Interfaces:**
- Consumes: Tasks 1–5.
- Produces:
```ts
// deps.ts (server-only)
export interface Deps { kv: KV; send: SendFn; secret: string; githubToken: string; ownerEmail: string; siteUrl: string; resolve: typeof resolveAssetUrl; now: () => number }
export function getDeps(): Deps;            // lazily built from env (Redis.fromEnv(), gmailSend(...))
export function __setDeps(d: Deps | null): void; // tests only
```
HTTP contract (JSON bodies):

| Route | Body / query | Success | Errors |
|---|---|---|---|
| `POST /api/download/request` | `{productId, name, email}` | `200 {ok:true}` | `400 {error:"invalid"}` (unknown product/no builds, name empty or >80 chars, bad email), `429 {error:"rate_limited"}`, `502 {error:"email_failed"}` |
| `POST /api/download/verify` | `{productId, email, code}` | `200 {ok:true, token, builds:[{id,label,url:"/api/download/file?token=…&build=<id>"}]}`; sends the visitor a link email (link: `${siteUrl}/download?token=…`, see below) and the owner a notification email | `400 {error:"wrong"\|"expired"\|"locked"\|"invalid"}` |
| `GET /api/download/file?token&build` | | `302` to the signed URL | invalid/expired token → `302 /download/expired`; used up → `302 /download/expired?reason=used`; GitHub failure → refund, `503` HTML page "Download temporarily unavailable" |

Also create `app/download/page.tsx`. The emailed link opens it: it reads `token`, verifies it server-side and lists one button per build (`/api/download/file?token=…&build=…`). Also create `app/download/expired/page.tsx` with the friendly message and a link to `/#apps`. `siteUrl` comes from env `SITE_URL`, falling back to `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`. Add `SITE_URL` to `.env.example`. IP comes from the `x-forwarded-for` first entry, or `"unknown"`. The owner email and the visitor link email failing after a successful verify are logged with `console.error` and do **not** fail the response.

- [ ] **Step 1: Failing tests** in `routes.test.ts`, calling the exported `POST`/`GET` with `new Request(...)` and `__setDeps` (memory KV, recording `send`, fake `resolve` returning `"https://signed.example/f"`):
  - Full flow: request → read the code from the recorded email → verify → body has `token` and 3 builds for syncatch → GET file ×3 → each `302` to `https://signed.example/f` → the 4th → `302` with Location ending `/download/expired?reason=used`.
  - `send` was called with the code email, then link + owner emails. The link email body contains `/download?token=`.
  - Unknown productId → 400. `bro` (no builds) → 400. Bad email → 400.
  - The 4th request for the same email → 429.
  - `send` throws on request → 502, `{error:"email_failed"}`.
  - Wrong code → 400 `wrong`. 5 wrong → `locked`.
  - Tampered token on file → 302 to `/download/expired`.
  - `resolve` throws `AssetUnavailable` → 503, and afterwards 3 successful downloads are still possible (refund).
  - No response body from any route contains `api.github.com`, `releases`, or `signed.example` except the `Location` header of a 302 from the file route.
- [ ] **Step 2: Run** `npx vitest run tests/download/routes.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the routes (each with `export const runtime = "nodejs"`), `deps.ts`, both pages and `.env.example` (all env names from Global Constraints + `SITE_URL`, empty values).
- [ ] **Step 4: Run** `npm test`. Expected: all PASS.
- [ ] **Step 5: Run** `npm run build`. Expected: build succeeds.
- [ ] **Step 6: Commit** `feat(download): add gated download API and pages`

---

### Task 7: Apps section — Bento grid, filter chips, watermarks

**Files:**
- Create: `components/sections/apps/Apps.tsx` (client), `components/sections/apps/AppTile.tsx`, `components/sections/apps/Watermark.tsx`
- Modify: `app/page.tsx` (insert `<Apps />` after `<Hero />`), `components/Navbar.tsx:87-91` (add `{ label: "Apps", href: "#apps" }` first)

**Interfaces:**
- Consumes: `apps`, `filterApps`, `AppProduct`, `WatermarkIcon` (Task 1).
- Produces: `<Apps />` (section `id="apps"`, `aria-labelledby="apps-heading"`). `<AppTile app onOpen(id) />` renders a `motion.button` with `layoutId={"app-" + app.id}`. `<Watermark icon className />` maps each `WatermarkIcon` to a lucide icon (hourglass→`Hourglass`, route→`Route`, knight→`Crown` or a custom SVG knight, branch→`GitBranch`, blueprint→`DraftingCompass`, heart→`HeartHandshake`, anchor→`Anchor`, bolt→`Zap`, imageLock→`ImageOff`, or a lock overlay, mic→`Mic`, clipboard→`ClipboardList`, lens→`ScanSearch`, plug→`Plug`, taxi→`CarTaxiFront`, wave→`AudioWaveform`). Check that each name exists in the installed lucide-react version, and substitute the closest icon if not.

Layout: heading "Apps" plus a one-line intro, then chips `All · Mobile · Web · Desktop · AI` (`role="tablist"`, the active chip has `aria-selected`). Grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, with flagships `lg:col-span-2 lg:row-span-2`. Each tile shows the product **logo** (40 px rounded square, top-left; if `logo` is absent, a styled badge with the watermark icon on an `accent`-tinted gradient) beside the name, then tag, pitch, a "Live" badge (green dot) if `live`, and the **watermark** at ~8% opacity positioned off the corner. The product `accent` tints the spotlight, the watermark and the hover border, so each tile has its own colour while the section stays indigo/zinc. Tiles enter with a short staggered fade-up on first scroll into view (`whileInView`, once). The cursor spotlight is a radial gradient following the pointer through CSS variables `--x/--y`, set on `pointermove`, and disabled under reduced motion. Filtering uses `AnimatePresence` + `layout`.

- [ ] **Step 1: Implement** the components and wire them into the page and navbar.
- [ ] **Step 2: Run** `npm run lint && npm run build`. Expected: no errors.
- [ ] **Step 3: Browser check** (`npm run dev`, Playwright MCP): the Apps section sits directly under the Hero; 15 tiles; "Mobile" shows only the Mobile products (syncatch, thodari, knightscope, omnidot, gallery); flagships are large at ≥1024 px and single-column at 390 px; check light and dark screenshots.
- [ ] **Step 4: Commit** `feat(apps): add bento grid with filters and watermarks`

---

### Task 8: Detail popup + download gate UI

**Files:**
- Create: `components/sections/apps/AppModal.tsx`, `components/sections/apps/DownloadGate.tsx`
- Modify: `components/sections/apps/Apps.tsx` (open state, render the modal)

**Interfaces:**
- Consumes: `AppProduct` (Task 1). HTTP contract (Task 6).
- Produces: `<AppModal app onClose />` and `<DownloadGate productId productName builds />`.

Modal: a `motion.div` with the same `layoutId` as the tile, a dimmed backdrop, `role="dialog"`, `aria-modal`, `aria-labelledby`. Esc, × and a backdrop click close it. Focus moves into the modal on open, Tab is trapped, and focus returns to the tile on close. Body scroll is locked while open. It goes full screen below `sm`. Content: logo (64 px) + tag + Live badge, name, pitch, screenshot (`next/image` from `app.screenshot`, or a large watermark panel if absent), then the three blocks **Why it exists** (`app.why`), **How it works** (`app.how` bullets) and **Get it** (Open live app ↗ if `live`, the `DownloadGate` if `builds`, Source code if `source`, and the stack line).

DownloadGate states: `idle` ("Get Android APK" or "Download" button) → `details` (name, email, "Send me a code") → `code` (6-box input with paste support, "Expires in 10 min", Resend → calls request again) → `ready` (one button per build linking to its `url`, plus the line "We've also emailed you a link: 3 downloads within 24 hours."). Error messages: `rate_limited` → "Too many requests. Try again in an hour."; `email_failed` → "Couldn't send the email. Please try again."; `wrong` → "That code isn't right."; `expired` → "Code expired. Request a new one."; `locked` → "Too many wrong tries. Request a new code."

- [ ] **Step 1: Implement** the modal and the gate.
- [ ] **Step 2: Run** `npm run lint && npm run build`. Expected: no errors.
- [ ] **Step 3: Browser check** with real `.env.local` credentials (Task 10 checklist items 1–4 done by the owner first, or else fake routes for UI only): open the SynCatch tile → the popup animates from the tile → the three blocks are visible → Esc closes and focus returns. Run the gate end to end with the owner's own email: code received, verify, three build buttons, the Android APK starts downloading. Wrong code shows the message. On mobile (390 px) the popup is full screen.
- [ ] **Step 4: Commit** `feat(apps): add detail popup and download gate`

---

### Task 9: Real logos, screenshots + copy review

**Files:** Create `public/apps/logos/<id>.(svg|png)` and `public/apps/<id>.png`. Modify `data/apps.ts` (`logo`, `screenshot`, `accent` fields).

Logo sources (verified to exist; copy, do not redraw):

| id | source |
|---|---|
| syncatch | `desktop-tools/syncatch/src-tauri/icons/app-icon.svg` |
| thodari | `mobile-apps/grouptrace/docs/icon.png` |
| knightscope | `mobile-apps/knightscope/public/icon.svg` |
| specarc | `web-apps/specarc/public/specarc-mark.svg` |
| anchor | `gh api repos/deepakraaaj/anchor-recovery/contents/public/icon.svg` (download raw) |
| omnidot | `mobile-apps/omnidot/app/src/main/res/drawable/ic_launcher_foreground.xml` (Android vector → convert paths to SVG by hand, keep colours) |
| gallery | `mobile-apps/gallery/android/app/src/main/res/drawable/ic_launcher_fg.xml` + `ic_launcher_bg.xml` (convert to one SVG) |
| careercommit | `web-apps/career-commit/public/icon.svg` **only if it is not the stock Next.js/v0 template icon**; otherwise no logo |

All paths are relative to `/home/deepakrajb/Desktop/Learning Projects/`. Thunai, Bro, Stash, TrustLens AI, FastMCP, SoundCraft Studio and NYC Taxi ETL have no logo in their repos. They use the badge fallback from Task 7, and must not get an invented logo. Set each `accent` from the logo's main colour. Where there's no logo, pick a distinct, tasteful hex that matches the product.

- [ ] **Step 0:** Copy/convert the logos into `public/apps/logos/`, set `logo` and `accent`, and check each one renders in the browser (`/apps/logos/<id>.svg`).
- [ ] **Step 1:** Capture 1280×800 screenshots of the 7 live URLs (Playwright MCP `browser_take_screenshot`) and save them to `public/apps/`.
- [ ] **Step 2:** Set `screenshot: "/apps/<id>.png"` for those 7 products.
- [ ] **Step 3: Run** `npm test && npm run build`. Expected: PASS.
- [ ] **Step 4:** List every `// COPY: needs owner review` entry for the owner in the hand-off message.
- [ ] **Step 5: Commit** `feat(apps): add real logos and product screenshots`

---

### Task 10: Owner setup checklist + production check

**Files:** Create `docs/apps-downloads-setup.md`

Checklist content, one numbered step each:
1. Create a free Upstash Redis database (region: Mumbai `ap-south-1`), and copy the REST URL and token.
2. Turn on Google 2-Step Verification, then create a Gmail App Password.
3. Create a GitHub fine-grained token: resource owner `deepakraaaj`, repos SynCatch, GroupTrace, knightscope, OmniDot, gallery, permission **Contents: Read-only**.
4. Generate `DOWNLOAD_TOKEN_SECRET` with `openssl rand -base64 32`.
5. Put all values in `.env.local` for local testing, and in Vercel → Project → Settings → Environment Variables (Production) for the live site. Set `SITE_URL` to the production URL.
6. Redeploy, then run the production check below.

- [ ] **Step 1:** Write the checklist.
- [ ] **Step 2: Production check** (after the owner finishes 1–6): on the live site, request a Thodari APK with the owner's email. The code email arrives and the verify works. The APK downloads. The emailed link opens `/download` and works. A 4th download goes to the "used up" page. The owner notification arrives. View the page source and network tab: no `github.com` release URL appears before the 302.
- [ ] **Step 3: Commit** `docs: add apps download setup checklist`
